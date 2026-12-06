/* Local Chatwoot poller — pulls conversations and upserts into an in-memory board store.
 *
 * Fail-closed when CHATWOOT_API_TOKEN is unset (no crash loop).
 * Not a hosted webhook: Firebase HTTPS Functions need Blaze; Spark path is library + local poll/proxy.
 */

"use strict";

const { createChatwootClient } = require("./chatwoot-client");
const { requireApiToken } = require("./chatwoot-config");
const {
  processQueuedReplies,
  reclaimStaleSending,
  syncSentReplyDelivery,
  announceReplySendStatus,
  readFirestoreServerNowMs,
} = require("./reply-outbox");

const DEFAULT_BACKOFF_MS = 1000;
const MAX_BACKOFF_MS = 60000;

function conversationToPayload(conv) {
  // Shape the list/detail payload like a webhook so ingest stays one path.
  const conversation = conv.conversation || conv;
  return {
    event: "conversation_updated",
    conversation,
    contact: (conversation.meta && conversation.meta.sender) || conversation.meta || {},
    message: Array.isArray(conversation.messages) && conversation.messages.length
      ? conversation.messages[conversation.messages.length - 1]
      : null,
  };
}

function parseRetryAfterMs(retryAfter, fallbackMs) {
  if (retryAfter == null || retryAfter === "") return fallbackMs;
  const asNum = Number(retryAfter);
  if (Number.isFinite(asNum) && asNum >= 0) {
    // Chatwoot / HTTP: integer seconds
    return Math.min(MAX_BACKOFF_MS, Math.max(0, asNum * 1000));
  }
  const when = Date.parse(String(retryAfter));
  if (Number.isFinite(when)) {
    return Math.min(MAX_BACKOFF_MS, Math.max(0, when - Date.now()));
  }
  return fallbackMs;
}

function createChatwootPoller(store, options) {
  const opts = options || {};
  const log = opts.log || console;
  const sleep =
    opts.sleep ||
    ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));

  let token;
  try {
    token = requireApiToken(opts.env || process.env);
  } catch (err) {
    if (err.code === "CHATWOOT_TOKEN_MISSING") {
      return {
        enabled: false,
        reason: err.message,
        start() {
          log.error("[chatwoot-poller] " + err.message);
          return { ok: false, error: err.code };
        },
        async stop() {},
        async tick() {
          throw err;
        },
      };
    }
    throw err;
  }

  const client = createChatwootClient({
    // Pass full env so pin check sees CHATWOOT_BASE_URL / CHATWOOT_ACCOUNT_ID.
    env: opts.env || process.env,
    baseUrl: opts.baseUrl,
    accountId: opts.accountId,
    fetchImpl: opts.fetchImpl,
    timeoutMs: opts.timeoutMs,
  });

  let timer = null;
  let running = false;
  let tickInFlight = null;
  let backoffMs = 0;

  async function tickOnce() {
    const data = await client.listConversations(opts.query || { status: "open" });
    // Prefer payload (listConversations always sets it). Do not let a non-array
    // data.data object / empty array hide the conversation list.
    let conversations = [];
    if (data && Array.isArray(data.payload)) {
      conversations = data.payload;
    } else if (data && data.data && typeof data.data === "object" && !Array.isArray(data.data) && Array.isArray(data.data.payload)) {
      conversations = data.data.payload;
    } else if (data && Array.isArray(data.data) && data.data.length > 0) {
      conversations = data.data;
    } else if (data && Array.isArray(data.conversations)) {
      conversations = data.conversations;
    }
    let upserted = 0;
    for (const conv of conversations) {
      const payload = conversationToPayload(conv);
      try {
        // Memory store is sync; Firestore Admin store is async — await either.
        await Promise.resolve(store.upsertFromChatwoot(payload, { origin: "live" }));
        upserted += 1;
      } catch (err) {
        if (err.code === "INGEST_UNKNOWN_INBOX") {
          log.warn("[chatwoot-poller] skip unknown inbox " + err.inbox_id);
          continue;
        }
        throw err;
      }
    }
    let replies = { processed: 0, results: [] };
    if (typeof store.getFirestore === "function") {
      const db = store.getFirestore();
      // Age checks must use Firestore server time (same source as createdAt),
      // not the poller wall clock. Fail closed if the sentinel read fails.
      let serverNowMs = null;
      try {
        serverNowMs = await readFirestoreServerNowMs(db);
      } catch (err) {
        log.warn(
          "[chatwoot-poller] server clock unavailable; skipping outbox this tick: " +
            (err && err.message ? err.message : err)
        );
      }
      if (serverNowMs != null && Number.isFinite(Number(serverNowMs))) {
        const clockOpts = { log, nowMs: Number(serverNowMs) };
        try {
          // Age-based reclaim so just-under leftovers become unknown once stale.
          await reclaimStaleSending(db, clockOpts);
        } catch (err) {
          log.warn(
            "[chatwoot-poller] stale sending reclaim error: " +
              (err && err.message ? err.message : err)
          );
        }
        try {
          replies = await processQueuedReplies(db, client, {
            ...clockOpts,
            limit: 10,
          });
        } catch (err) {
          log.warn(
            "[chatwoot-poller] reply outbox error: " +
              (err && err.message ? err.message : err)
          );
        }
        try {
          await syncSentReplyDelivery(db, client, clockOpts);
        } catch (err) {
          log.warn(
            "[chatwoot-poller] delivery sync error: " +
              (err && err.message ? err.message : err)
          );
        }
      }
    }

    backoffMs = 0;
    log.info(
      "[chatwoot-poller] tick ok upserted=" +
        upserted +
        " total=" +
        conversations.length +
        " replies=" +
        (replies.processed || 0)
    );
    return { ok: true, upserted, total: conversations.length, replies };
  }

  async function tick() {
    try {
      return await tickOnce();
    } catch (err) {
      const status = err && err.status;
      const isRateLimited = status === 429;
      const isServerError = status >= 500 && status <= 599;
      if (isRateLimited || isServerError) {
        const fallback = backoffMs > 0 ? Math.min(MAX_BACKOFF_MS, backoffMs * 2) : DEFAULT_BACKOFF_MS;
        const delay = parseRetryAfterMs(err.retryAfter, fallback);
        backoffMs = Math.max(fallback, delay || DEFAULT_BACKOFF_MS);
        log.warn(
          "[chatwoot-poller] HTTP " + status + " — backing off " + backoffMs + "ms"
        );
        await sleep(backoffMs);
        return { ok: false, status, backoffMs, retried: true };
      }
      throw err;
    }
  }

  /** Skip if a previous tick is still running (overlapping interval). */
  function runTick() {
    if (tickInFlight) {
      log.info("[chatwoot-poller] skip overlapping tick");
      return Promise.resolve({ ok: true, skipped: true });
    }
    tickInFlight = Promise.resolve()
      .then(() => tick())
      .catch((err) => {
        log.error("[chatwoot-poller] tick failed:", err.message || err);
        // Fail closed: stop the loop on auth/config errors to avoid crash loops.
        if (err.code === "CHATWOOT_TOKEN_MISSING" || err.status === 401) {
          stopSync();
        }
        throw err;
      })
      .finally(() => {
        tickInFlight = null;
      });
    return tickInFlight;
  }

  function stopSync() {
    running = false;
    if (timer) clearInterval(timer);
    timer = null;
  }

  function start() {
    if (running) return { ok: true, already: true };
    const intervalMs = Math.max(5000, Number(opts.intervalMs) || 30000);
    running = true;
    // Kill-switch status once at startup (ticks stay quiet when sending is off).
    announceReplySendStatus(log, opts.env || process.env);
    // Crash leftovers: reclaim ALL leftover `sending` docs on startup
    // (previous process is dead). Age-threshold reclaim runs on each tick.
    // Never resend.
    const ready =
      typeof store.getFirestore === "function"
        ? reclaimStaleSending(store.getFirestore(), {
            log,
            reclaimAll: true,
            startup: true,
          }).catch((err) => {
            log.warn(
              "[chatwoot-poller] stale sending reclaim error: " +
                (err && err.message ? err.message : err)
            );
          })
        : Promise.resolve();
    ready.finally(() => {
      if (!running) return;
      runTick().catch(() => {});
    });
    timer = setInterval(() => {
      runTick().catch(() => {});
    }, intervalMs);
    // Do not unref: live poller.js must stay alive across poll intervals.
    log.info("[chatwoot-poller] started (interval " + intervalMs + "ms, account " + client.accountId + ")");
    return { ok: true, intervalMs };
  }

  async function stop() {
    stopSync();
    if (tickInFlight) {
      try {
        await tickInFlight;
      } catch {
        // Drain in-flight tick errors on shutdown.
      }
    }
  }

  return {
    enabled: true,
    start,
    stop,
    tick: runTick,
    client,
    get inFlight() {
      return tickInFlight != null;
    },
    get backoffMs() {
      return backoffMs;
    },
  };
}

module.exports = { createChatwootPoller, conversationToPayload, parseRetryAfterMs };
