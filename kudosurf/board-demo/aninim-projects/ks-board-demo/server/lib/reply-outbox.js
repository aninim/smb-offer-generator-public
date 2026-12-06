/* Firestore replies outbox → Chatwoot outgoing messages (Admin SDK).
 * Idempotent: claim queued→sending in a transaction, POST once, then sent|failed|unknown.
 * Kill switch: sending is OFF unless env KS_REPLY_SEND=1 (default off).
 * Conversation/inbox always taken from the live ticket (client ids ignored).
 */

"use strict";

const admin = require("firebase-admin");

const REPLIES = "replies";
const TICKETS = "tickets";
const MAX_ERROR_LEN = 500;
const REPLY_SEND_DISABLED_MSG =
  "reply sending disabled (set KS_REPLY_SEND=1 to enable)";

/** Real pinned Chatwoot inbox ids only (not synthetic fixture ids). */
const LIVE_INBOX_IDS = Object.freeze(
  new Set(["156872", "156878", "156880", "156949", "156950"])
);

/** Statuses that block another outbound for the same ticket. */
const BLOCKING_STATUSES = Object.freeze(["queued", "sending", "unknown"]);

/**
 * Per-conversation rate limit: at most one outbound attempt (sent/sending/unknown)
 * to the same conversation within this window. Extras → failed_rejected, no POST.
 */
const CONVERSATION_RATE_LIMIT_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Age after which a `sending` doc is considered stale and reclaimed to unknown.
 * Inclusive boundary: reclaim when claimedAt <= nowMs - STALE_SENDING_MS.
 */
const STALE_SENDING_MS = 15 * 60 * 1000; // 15 minutes

/**
 * Max age for a `queued` reply before claim expires it (never POSTs).
 * Inclusive: expire when ageMs >= max (createdAt <= nowMs - maxAgeMs).
 * Override via options.maxQueuedAgeMs or env KS_REPLY_QUEUED_MAX_AGE_MS.
 */
const DEFAULT_MAX_QUEUED_AGE_MS = 10 * 60 * 1000; // 10 minutes

/** Re-check Chatwoot delivery for sent replies within this lookback window. */
const DEFAULT_DELIVERY_LOOKBACK_MS = 24 * 60 * 60 * 1000; // 24 hours
/** Cap Chatwoot message GETs per tick. */
const DEFAULT_DELIVERY_CHECK_LIMIT = 20;

const UNKNOWN_COPY = "may have sent, check Chatwoot";
const QUEUED_EXPIRED_COPY = "queued reply expired";
const DELIVERY_PAGE_CAP_COPY = "message list page cap";
const TERMINAL_DELIVERY_STATUSES = Object.freeze(["read", "failed", "unknown-stale"]);

/** Dedicated sentinel doc for Firestore server time (not tickets/replies). */
const POLLER_META = "poller_meta";
const POLLER_CLOCK_DOC = "clock";

function scrubErrorText(err) {
  let s = String((err && err.message) || err || "send failed");
  s = s.replace(/api_access_token[=:\s]\S+/gi, "api_access_token=[redacted]");
  s = s.replace(/Bearer\s+\S+/gi, "Bearer [redacted]");
  s = s.replace(/AIza[0-9A-Za-z_-]{10,}/g, "[redacted]");
  return s.slice(0, MAX_ERROR_LEN);
}

function extractChatwootMessageId(result) {
  if (!result || typeof result !== "object") return null;
  if (result.id != null) return String(result.id);
  if (result.message && result.message.id != null) return String(result.message.id);
  if (result.payload && result.payload.id != null) return String(result.payload.id);
  return null;
}

/** Sending is off unless KS_REPLY_SEND is exactly "1". */
function isReplySendEnabled(env) {
  const e = env || process.env;
  return String(e.KS_REPLY_SEND || "") === "1";
}

/**
 * Log the kill-switch line once at poller startup (not on every tick).
 * Returns whether sending is enabled.
 */
function announceReplySendStatus(log, env) {
  const l = log || console;
  if (!isReplySendEnabled(env)) {
    l.info(REPLY_SEND_DISABLED_MSG);
    return false;
  }
  return true;
}

function isLiveInboxId(inboxId) {
  return LIVE_INBOX_IDS.has(String(inboxId));
}

function toMillis(ts) {
  if (ts == null) return 0;
  if (typeof ts.toMillis === "function") return ts.toMillis();
  if (ts instanceof Date) return ts.getTime();
  if (typeof ts === "number" && Number.isFinite(ts)) return ts;
  // FieldValue.serverTimestamp() sentinel or unknown → treat as now
  return Date.now();
}

function isAmbiguousSendError(err) {
  if (!err) return true;
  if (err.code === "CHATWOOT_TIMEOUT" || err.name === "AbortError") return true;
  const status = err.status;
  if (status == null) return true;
  if (status >= 500 && status <= 599) return true;
  return false;
}

function isDefiniteClientError(err) {
  const status = err && err.status;
  return status >= 400 && status <= 499;
}

/**
 * Resolve live ticket send target from a ticket snapshot (or missing).
 * Client-provided conversationId/inboxId on the reply are ignored.
 */
function ticketSendTargetFromSnap(ticketId, ticketSnap) {
  if (!ticketId) {
    return { ok: false, reason: "missing ticketId" };
  }
  if (!ticketSnap || !ticketSnap.exists) {
    return { ok: false, reason: "ticket missing" };
  }
  const ticket = ticketSnap.data() || {};
  if (ticket.origin !== "live") {
    return { ok: false, reason: "ticket origin not live" };
  }
  const conversationId =
    ticket.cw_conversation_id != null ? String(ticket.cw_conversation_id) : "";
  const inboxId = ticket.cw_inbox_id != null ? String(ticket.cw_inbox_id) : "";
  if (!conversationId || !inboxId) {
    return { ok: false, reason: "ticket missing conversation/inbox" };
  }
  if (!isLiveInboxId(inboxId)) {
    return { ok: false, reason: "inbox not in pinned live map" };
  }
  return { ok: true, ticketId, conversationId, inboxId };
}

/**
 * Resolve "now" for age checks.
 * Prefer Firestore server time when provided (serverNowMs / getServerNowMs) so
 * queued expiry is not skewed by the poller wall clock; else injectable
 * nowMs / now() / clock() for tests; else Date.now().
 */
function resolveNowMs(opts) {
  const o = opts || {};
  if (o.serverNowMs != null) {
    const n = Number(o.serverNowMs);
    if (Number.isFinite(n)) return n;
  }
  if (typeof o.getServerNowMs === "function") {
    const n = Number(o.getServerNowMs());
    if (Number.isFinite(n)) return n;
  }
  if (o.nowMs != null) return Number(o.nowMs);
  if (typeof o.now === "function") return Number(o.now());
  if (typeof o.clock === "function") return Number(o.clock());
  return Date.now();
}

/**
 * Obtain Firestore server "now" via a sentinel write to poller_meta/clock.
 * Uses the same server-time source as rules-forced createdAt timestamps.
 * Throws on failure (caller should fail closed / skip outbox for the tick).
 */
async function readFirestoreServerNowMs(db, options) {
  const opts = options || {};
  const metaColl = opts.metaCollection || POLLER_META;
  const clockId = opts.clockDocId || POLLER_CLOCK_DOC;
  const ref = db.collection(metaColl).doc(clockId);
  await ref.set(
    { t: admin.firestore.FieldValue.serverTimestamp() },
    { merge: true }
  );
  const snap = await ref.get();
  if (!snap || !snap.exists) {
    const err = new Error("poller clock sentinel missing after write");
    err.code = "POLLER_CLOCK_UNAVAILABLE";
    throw err;
  }
  if (snap.updateTime && typeof snap.updateTime.toMillis === "function") {
    const ms = snap.updateTime.toMillis();
    if (Number.isFinite(ms)) return ms;
  }
  const data = typeof snap.data === "function" ? snap.data() : snap.data;
  const field = data && data.t;
  const fieldMs = createdAtMillis(field);
  if (fieldMs != null) return fieldMs;
  const err = new Error("poller clock sentinel has no readable server time");
  err.code = "POLLER_CLOCK_UNAVAILABLE";
  throw err;
}

/**
 * True when n is a finite number in the inclusive 1..DEFAULT_MAX_QUEUED_AGE_MS band
 * (same cap as scripts/run-poller-live.sh --queued-max-age-ms=N).
 */
function isAllowedQueuedAgeMs(n) {
  return (
    Number.isFinite(n) &&
    n >= 1 &&
    n <= DEFAULT_MAX_QUEUED_AGE_MS
  );
}

/**
 * Max queued age: options.maxQueuedAgeMs, else KS_REPLY_QUEUED_MAX_AGE_MS, else 10m.
 * Accepted values are integers/numbers in 1..600000 inclusive. Invalid option or env
 * values fall back to DEFAULT_MAX_QUEUED_AGE_MS with a warning (invalid option does
 * not fall through to env).
 */
function resolveMaxQueuedAgeMs(opts, env) {
  const o = opts || {};
  const log = o.log || console;
  if (o.maxQueuedAgeMs != null) {
    const n = Number(o.maxQueuedAgeMs);
    if (isAllowedQueuedAgeMs(n)) return n;
    log.warn(
      "[reply-outbox] rejected maxQueuedAgeMs=" +
        String(o.maxQueuedAgeMs) +
        "; using default " +
        DEFAULT_MAX_QUEUED_AGE_MS
    );
    return DEFAULT_MAX_QUEUED_AGE_MS;
  }
  const e = env || process.env;
  const raw = e && e.KS_REPLY_QUEUED_MAX_AGE_MS;
  if (raw != null && String(raw).trim() !== "") {
    const n = Number(raw);
    if (isAllowedQueuedAgeMs(n)) return n;
    log.warn(
      "[reply-outbox] rejected KS_REPLY_QUEUED_MAX_AGE_MS=" +
        String(raw) +
        "; using default " +
        DEFAULT_MAX_QUEUED_AGE_MS
    );
    return DEFAULT_MAX_QUEUED_AGE_MS;
  }
  return DEFAULT_MAX_QUEUED_AGE_MS;
}

/**
 * Parse createdAt for queued-age expiry; null means missing/unparseable → expire.
 */
function createdAtMillis(ts) {
  if (ts == null) return null;
  if (typeof ts.toMillis === "function") {
    const ms = ts.toMillis();
    return Number.isFinite(ms) ? ms : null;
  }
  if (ts instanceof Date) {
    const ms = ts.getTime();
    return Number.isFinite(ms) ? ms : null;
  }
  if (typeof ts === "number" && Number.isFinite(ts)) return ts;
  return null;
}

/**
 * Claim one reply doc for send. Returns data if claimed, null if skipped,
 * `{ expired: true }` when createdAt is too old/missing (no POST),
 * or `{ rejected: true }` when the ticket is missing/not live (no POST).
 * Inside the same transaction: age-check, load the ticket, require origin==live,
 * and overwrite conversationId/inboxId from the ticket before anything else.
 */
async function claimQueuedReply(db, replyId, options) {
  const opts = options || {};
  const nowMs = resolveNowMs(opts);
  const maxAgeMs = resolveMaxQueuedAgeMs(opts, opts.env);
  const ref = db.collection(REPLIES).doc(String(replyId));
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) return null;
    const data = snap.data() || {};
    if (data.status !== "queued") return null;

    // Fail closed: missing/unparseable createdAt, or age >= max → expired (never POST).
    const createdMs = createdAtMillis(data.createdAt);
    if (createdMs == null || nowMs - createdMs >= maxAgeMs) {
      tx.update(ref, {
        status: "expired",
        error: scrubErrorText(QUEUED_EXPIRED_COPY),
        expiredAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      return {
        id: snap.id,
        ...data,
        status: "expired",
        expired: true,
        error: QUEUED_EXPIRED_COPY,
      };
    }

    const ticketId = data.ticketId != null ? String(data.ticketId) : "";
    const ticketRef = ticketId ? db.collection(TICKETS).doc(ticketId) : null;
    const ticketSnap = ticketRef ? await tx.get(ticketRef) : null;
    const target = ticketSendTargetFromSnap(ticketId, ticketSnap);
    if (!target.ok) {
      tx.update(ref, {
        status: "failed_rejected",
        error: scrubErrorText(target.reason),
        failedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      return {
        id: snap.id,
        ...data,
        status: "failed_rejected",
        rejected: true,
        error: target.reason,
      };
    }

    tx.update(ref, {
      status: "sending",
      claimedAt: admin.firestore.FieldValue.serverTimestamp(),
      conversationId: target.conversationId,
      inboxId: target.inboxId,
    });
    return {
      id: snap.id,
      ...data,
      status: "sending",
      conversationId: target.conversationId,
      inboxId: target.inboxId,
    };
  });
}

async function markStatus(db, replyId, patch) {
  const ref = db.collection(REPLIES).doc(String(replyId));
  await ref.update(patch);
}

/**
 * Load live ticket and return conversation/inbox from the ticket only.
 * Client-provided conversationId/inboxId on the reply are ignored.
 */
async function resolveTicketSendTarget(db, claimed) {
  const ticketId = claimed && claimed.ticketId != null ? String(claimed.ticketId) : "";
  if (!ticketId) {
    return ticketSendTargetFromSnap("", null);
  }
  const snap = await db.collection(TICKETS).doc(ticketId).get();
  return ticketSendTargetFromSnap(ticketId, snap);
}

/**
 * Reject if another queued/sending/unknown reply already exists for this ticket.
 */
async function findBlockingSibling(db, ticketId, selfId) {
  const snap = await db.collection(REPLIES).where("ticketId", "==", String(ticketId)).get();
  for (const doc of snap.docs) {
    if (String(doc.id) === String(selfId)) continue;
    const data = doc.data() || {};
    if (BLOCKING_STATUSES.includes(data.status)) {
      return { id: doc.id, status: data.status };
    }
  }
  return null;
}

/**
 * Reject if this conversation had a send attempt within CONVERSATION_RATE_LIMIT_MS.
 * Uses the ticket-derived conversationId over ALL replies for that conversation:
 * query by conversationId plus by ticketId (including other tickets that share
 * the same cw_conversation_id, so forged client conversationIds still count).
 */
async function findRateLimitedSibling(db, conversationId, ticketId, selfId, nowMs) {
  const conv = String(conversationId);
  const seen = new Set();
  const candidates = [];

  async function absorb(snap) {
    for (const doc of snap.docs) {
      const id = String(doc.id);
      if (seen.has(id)) continue;
      seen.add(id);
      candidates.push(doc);
    }
  }

  await absorb(
    await db.collection(REPLIES).where("conversationId", "==", conv).get()
  );
  if (ticketId) {
    await absorb(
      await db.collection(REPLIES).where("ticketId", "==", String(ticketId)).get()
    );
  }

  // Other live tickets that share this conversation (covers forged client ids).
  const ticketSnap = await db
    .collection(TICKETS)
    .where("cw_conversation_id", "==", conv)
    .get();
  for (const tdoc of ticketSnap.docs) {
    await absorb(
      await db.collection(REPLIES).where("ticketId", "==", String(tdoc.id)).get()
    );
  }

  const windowStart = nowMs - CONVERSATION_RATE_LIMIT_MS;
  for (const doc of candidates) {
    if (String(doc.id) === String(selfId)) continue;
    const data = doc.data() || {};
    const st = data.status;
    if (st !== "sent" && st !== "sending" && st !== "unknown") continue;
    const when = toMillis(data.sentAt || data.claimedAt || data.unknownAt || data.createdAt);
    if (when >= windowStart) {
      return { id: doc.id, status: st };
    }
  }
  return null;
}

/**
 * Move stale `sending` docs to `unknown`. Never resend.
 * Backfills ticket-derived conversationId/inboxId when the ticket is live.
 * Logs reply id only (no secrets).
 *
 * Age threshold (default): reclaim when claimedAt is missing/unparseable OR
 * claimedAt <= nowMs - staleMs (inclusive at the boundary).
 * Startup / crash leftovers: pass opts.reclaimAll or opts.startup to reclaim
 * every leftover `sending` doc immediately (previous process is dead).
 */
async function reclaimStaleSending(db, options) {
  const opts = options || {};
  const log = opts.log || console;
  const nowMs = resolveNowMs(opts);
  const staleMs =
    opts.staleMs != null ? Number(opts.staleMs) : STALE_SENDING_MS;
  const reclaimAll = opts.reclaimAll === true || opts.startup === true;
  const snap = await db.collection(REPLIES).where("status", "==", "sending").get();
  let reclaimed = 0;
  for (const doc of snap.docs) {
    const data = doc.data() || {};
    if (!reclaimAll) {
      const claimedMs = claimedAtMillis(data.claimedAt);
      // Inclusive boundary: claimedAt <= nowMs - staleMs → reclaim.
      if (claimedMs != null && claimedMs > nowMs - staleMs) {
        continue;
      }
    }
    const patch = {
      status: "unknown",
      error: UNKNOWN_COPY,
      unknownAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    const target = await resolveTicketSendTarget(db, data);
    if (target.ok) {
      patch.conversationId = target.conversationId;
      patch.inboxId = target.inboxId;
    }
    await markStatus(db, doc.id, patch);
    log.warn("[reply-outbox] stale sending → unknown reply=" + doc.id);
    reclaimed += 1;
  }
  return { reclaimed };
}

/** Parse claimedAt for stale reclaim; null means missing/unparseable → reclaim. */
function claimedAtMillis(ts) {
  if (ts == null) return null;
  if (typeof ts.toMillis === "function") {
    const ms = ts.toMillis();
    return Number.isFinite(ms) ? ms : null;
  }
  if (ts instanceof Date) {
    const ms = ts.getTime();
    return Number.isFinite(ms) ? ms : null;
  }
  if (typeof ts === "number" && Number.isFinite(ts)) return ts;
  return null;
}

/**
 * Send a single claimed reply via Chatwoot. Caller must have claimed queued→sending.
 * Ticket supplies conversation/inbox. Ambiguous outcomes → unknown (not failed).
 */
async function completeReplySend(db, client, claimed, options) {
  const opts = options || {};
  const nowMs = resolveNowMs(opts);
  const ref = db.collection(REPLIES).doc(String(claimed.id));

  const target = await resolveTicketSendTarget(db, claimed);
  if (!target.ok) {
    await markStatus(db, claimed.id, {
      status: "failed_rejected",
      error: scrubErrorText(target.reason),
      failedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return { ok: false, id: claimed.id, rejected: true, error: target.reason };
  }

  // Write ticket-sourced ids BEFORE cap/block checks so the per-conversation
  // rate limit keys on the ticket's conversationId, never a forged client id.
  await markStatus(db, claimed.id, {
    conversationId: target.conversationId,
    inboxId: target.inboxId,
  });

  const sibling = await findBlockingSibling(db, target.ticketId, claimed.id);
  if (sibling) {
    const reason = "ticket already has " + sibling.status + " reply";
    await markStatus(db, claimed.id, {
      status: "failed_rejected",
      error: scrubErrorText(reason),
      failedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return { ok: false, id: claimed.id, rejected: true, error: reason };
  }

  const rateHit = await findRateLimitedSibling(
    db,
    target.conversationId,
    target.ticketId,
    claimed.id,
    nowMs
  );
  if (rateHit) {
    const reason =
      "conversation rate limit (" +
      CONVERSATION_RATE_LIMIT_MS / 60000 +
      " min)";
    await markStatus(db, claimed.id, {
      status: "failed_rejected",
      error: scrubErrorText(reason),
      failedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return { ok: false, id: claimed.id, rejected: true, error: reason };
  }

  let posted = false;
  try {
    const result = await client.createOutgoingMessage(
      target.conversationId,
      claimed.text
    );
    posted = true;
    const chatwootMessageId = extractChatwootMessageId(result);
    try {
      await ref.update({
        status: "sent",
        chatwootMessageId: chatwootMessageId,
        sentAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      return { ok: true, id: claimed.id, chatwootMessageId };
    } catch (writeErr) {
      try {
        await markStatus(db, claimed.id, {
          status: "unknown",
          error: UNKNOWN_COPY,
          unknownAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      } catch {
        // Best-effort; outcome is still unknown.
      }
      return {
        ok: false,
        id: claimed.id,
        unknown: true,
        error: scrubErrorText(writeErr || UNKNOWN_COPY),
      };
    }
  } catch (err) {
    if (posted || isAmbiguousSendError(err) || !isDefiniteClientError(err)) {
      await markStatus(db, claimed.id, {
        status: "unknown",
        error: UNKNOWN_COPY,
        unknownAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      return {
        ok: false,
        id: claimed.id,
        unknown: true,
        error: scrubErrorText(err),
      };
    }
    const error = scrubErrorText(err);
    await markStatus(db, claimed.id, {
      status: "failed",
      error,
      failedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return { ok: false, id: claimed.id, error };
  }
}

/**
 * Process up to `limit` queued replies. Each is claimed once; POST at most once per doc.
 * When KS_REPLY_SEND is not "1", does not claim, mark sending, or POST.
 * Does not log the disabled line (call announceReplySendStatus once at startup).
 */
async function processQueuedReplies(db, client, options) {
  const opts = options || {};
  const log = opts.log || console;
  const env = opts.env || process.env;
  if (!isReplySendEnabled(env)) {
    return { processed: 0, results: [], sendingDisabled: true };
  }
  const limit = Math.max(1, Number(opts.limit) || 10);
  const snap = await db
    .collection(REPLIES)
    .where("status", "==", "queued")
    .limit(limit)
    .get();

  const results = [];
  for (const doc of snap.docs) {
    const claimed = await claimQueuedReply(db, doc.id, opts);
    if (!claimed) {
      results.push({ id: doc.id, skipped: true });
      continue;
    }
    if (claimed.expired) {
      log.warn(
        "[reply-outbox] expired reply=" + claimed.id + " err=" + claimed.error
      );
      results.push({
        ok: false,
        id: claimed.id,
        expired: true,
        error: claimed.error,
      });
      continue;
    }
    if (claimed.rejected) {
      log.warn(
        "[reply-outbox] rejected reply=" + claimed.id + " err=" + claimed.error
      );
      results.push({
        ok: false,
        id: claimed.id,
        rejected: true,
        error: claimed.error,
      });
      continue;
    }
    const outcome = await completeReplySend(db, client, claimed, opts);
    if (outcome.ok) {
      log.info("[reply-outbox] sent reply=" + outcome.id + " cwMsg=" + outcome.chatwootMessageId);
    } else if (outcome.rejected) {
      log.warn("[reply-outbox] rejected reply=" + outcome.id + " err=" + outcome.error);
    } else if (outcome.unknown) {
      log.warn("[reply-outbox] unknown reply=" + outcome.id + " err=" + outcome.error);
    } else {
      log.warn("[reply-outbox] failed reply=" + outcome.id + " err=" + outcome.error);
    }
    results.push(outcome);
  }
  return { processed: results.length, results };
}

/**
 * Map a Chatwoot message payload to deliveryStatus: sent | delivered | read | failed.
 */
function mapChatwootDeliveryStatus(message) {
  const msg = message && typeof message === "object" ? message : {};
  const ca = msg.content_attributes && typeof msg.content_attributes === "object"
    ? msg.content_attributes
    : {};
  if (ca.external_error) return "failed";
  const raw = String(msg.status != null ? msg.status : "").toLowerCase().trim();
  if (raw === "failed" || raw === "fail") return "failed";
  if (raw === "read") return "read";
  if (raw === "delivered") return "delivered";
  if (raw === "sent") return "sent";
  return "sent";
}

function extractDeliveryError(message) {
  const msg = message && typeof message === "object" ? message : {};
  const ca = msg.content_attributes && typeof msg.content_attributes === "object"
    ? msg.content_attributes
    : {};
  if (ca.external_error) return String(ca.external_error);
  if (msg.external_error) return String(msg.external_error);
  return null;
}

/**
 * Re-check recent status==sent replies against Chatwoot message delivery.
 * Does not change outbox `status` (stays "sent"); never re-POSTs.
 * Skips terminal deliveryStatus read|failed; skips docs older than lookback.
 */
async function syncSentReplyDelivery(db, client, options) {
  const opts = options || {};
  const log = opts.log || console;
  const nowMs = resolveNowMs(opts);
  const lookbackMs =
    opts.deliveryLookbackMs != null
      ? Number(opts.deliveryLookbackMs)
      : DEFAULT_DELIVERY_LOOKBACK_MS;
  const limit = Math.max(
    1,
    Number(opts.deliveryCheckLimit != null ? opts.deliveryCheckLimit : DEFAULT_DELIVERY_CHECK_LIMIT)
  );
  const fetchLimit = Math.min(100, Math.max(limit * 2, limit));

  if (!client || typeof client.getMessage !== "function") {
    return { checked: 0, updated: 0, results: [], skipped: true };
  }

  const snap = await db
    .collection(REPLIES)
    .where("status", "==", "sent")
    .limit(fetchLimit)
    .get();

  let checked = 0;
  let updated = 0;
  let fetched = 0;
  const results = [];

  for (const doc of snap.docs) {
    if (checked >= limit) break;
    const data = doc.data() || {};
    const messageId = data.chatwootMessageId != null ? String(data.chatwootMessageId) : "";
    const conversationId = data.conversationId != null ? String(data.conversationId) : "";
    if (!messageId || !conversationId) continue;

    const ds = data.deliveryStatus != null ? String(data.deliveryStatus) : "";
    if (TERMINAL_DELIVERY_STATUSES.includes(ds)) continue;

    const whenMs = createdAtMillis(data.sentAt) ?? createdAtMillis(data.createdAt);
    if (whenMs == null || nowMs - whenMs > lookbackMs) continue;

    checked += 1;
    try {
      const message = await client.getMessage(conversationId, messageId);
      fetched += 1;
      const deliveryStatus = mapChatwootDeliveryStatus(message);
      const rawErr = extractDeliveryError(message);
      const deliveryError = rawErr ? scrubErrorText(rawErr) : "";
      const prevStatus = data.deliveryStatus != null ? String(data.deliveryStatus) : "";
      const prevErr = data.deliveryError != null ? String(data.deliveryError) : "";
      if (prevStatus === deliveryStatus && prevErr === deliveryError) {
        results.push({ id: doc.id, unchanged: true, deliveryStatus });
        continue;
      }
      const patch = {
        deliveryStatus,
        deliveryCheckedAt: admin.firestore.FieldValue.serverTimestamp(),
      };
      if (deliveryError) {
        patch.deliveryError = deliveryError;
      } else if (prevErr) {
        patch.deliveryError = "";
      }
      await markStatus(db, doc.id, patch);
      updated += 1;
      results.push({ id: doc.id, ok: true, deliveryStatus, deliveryError });
    } catch (err) {
      if (err && err.code === "CHATWOOT_MESSAGE_PAGE_CAP") {
        // Stay status=sent; mark delivery unknown-stale; never re-POST.
        const deliveryError = scrubErrorText(DELIVERY_PAGE_CAP_COPY);
        const prevStatus = data.deliveryStatus != null ? String(data.deliveryStatus) : "";
        const prevErr = data.deliveryError != null ? String(data.deliveryError) : "";
        if (prevStatus === "unknown-stale" && prevErr === deliveryError) {
          results.push({
            id: doc.id,
            unchanged: true,
            deliveryStatus: "unknown-stale",
            pageCap: true,
          });
          continue;
        }
        await markStatus(db, doc.id, {
          deliveryStatus: "unknown-stale",
          deliveryError,
          deliveryCheckedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        updated += 1;
        results.push({
          id: doc.id,
          ok: true,
          deliveryStatus: "unknown-stale",
          pageCap: true,
        });
        continue;
      }
      log.warn(
        "[reply-outbox] delivery check failed reply=" +
          doc.id +
          " err=" +
          scrubErrorText(err)
      );
      results.push({ id: doc.id, ok: false, error: scrubErrorText(err) });
    }
  }

  return { checked, updated, fetched, results };
}

module.exports = {
  REPLIES,
  TICKETS,
  POLLER_META,
  POLLER_CLOCK_DOC,
  LIVE_INBOX_IDS,
  BLOCKING_STATUSES,
  CONVERSATION_RATE_LIMIT_MS,
  STALE_SENDING_MS,
  DEFAULT_MAX_QUEUED_AGE_MS,
  DEFAULT_DELIVERY_LOOKBACK_MS,
  DEFAULT_DELIVERY_CHECK_LIMIT,
  TERMINAL_DELIVERY_STATUSES,
  UNKNOWN_COPY,
  QUEUED_EXPIRED_COPY,
  DELIVERY_PAGE_CAP_COPY,
  REPLY_SEND_DISABLED_MSG,
  scrubErrorText,
  extractChatwootMessageId,
  isReplySendEnabled,
  announceReplySendStatus,
  isLiveInboxId,
  resolveNowMs,
  resolveMaxQueuedAgeMs,
  readFirestoreServerNowMs,
  claimQueuedReply,
  resolveTicketSendTarget,
  reclaimStaleSending,
  completeReplySend,
  processQueuedReplies,
  syncSentReplyDelivery,
  mapChatwootDeliveryStatus,
  extractDeliveryError,
};
