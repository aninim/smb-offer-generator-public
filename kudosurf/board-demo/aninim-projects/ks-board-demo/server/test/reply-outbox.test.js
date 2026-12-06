"use strict";

const assert = require("node:assert/strict");
const { describe, it } = require("node:test");
const {
  scrubErrorText,
  extractChatwootMessageId,
  isReplySendEnabled,
  claimQueuedReply,
  completeReplySend,
  processQueuedReplies,
  reclaimStaleSending,
  syncSentReplyDelivery,
  announceReplySendStatus,
  readFirestoreServerNowMs,
  resolveNowMs,
  resolveMaxQueuedAgeMs,
  CONVERSATION_RATE_LIMIT_MS,
  STALE_SENDING_MS,
  DEFAULT_MAX_QUEUED_AGE_MS,
  DEFAULT_DELIVERY_LOOKBACK_MS,
  REPLY_SEND_DISABLED_MSG,
  UNKNOWN_COPY,
  DELIVERY_PAGE_CAP_COPY,
  POLLER_META,
  POLLER_CLOCK_DOC,
} = require("../lib/reply-outbox");
const { createChatwootClient } = require("../lib/chatwoot-client");

/** Existing send-path tests enable the kill switch explicitly. */
const SEND_ON = { KS_REPLY_SEND: "1" };
const quietLog = { info() {}, warn() {} };

const LIVE_TICKET = {
  origin: "live",
  cw_conversation_id: "2",
  cw_inbox_id: "156949",
};

/**
 * In-memory Firestore stub with replies + tickets (+ optional poller_meta) collections.
 * seed: { tickets?: { id: data }, replies?: { id: data } }
 * Flat { id: data } is treated as replies-only for short tests.
 * options.serverNowMs: wall time used for sentinel updateTime / serverTimestamp field.
 */
function createMemoryDb(seed, options) {
  const opts = options || {};
  const tickets = new Map();
  const replies = new Map();
  const pollerMeta = new Map();
  const updateTimes = new Map(); // coll/id → millis
  const raw = seed || {};
  if (raw.tickets || raw.replies || raw.poller_meta) {
    for (const [id, data] of Object.entries(raw.tickets || {})) {
      tickets.set(String(id), { ...data });
    }
    for (const [id, data] of Object.entries(raw.replies || {})) {
      replies.set(String(id), { ...data });
    }
    for (const [id, data] of Object.entries(raw.poller_meta || {})) {
      pollerMeta.set(String(id), { ...data });
    }
  } else {
    for (const [id, data] of Object.entries(raw)) {
      replies.set(String(id), { ...data });
    }
  }

  function collMap(name) {
    if (name === "tickets") return tickets;
    if (name === "replies") return replies;
    if (name === "poller_meta" || name === POLLER_META) return pollerMeta;
    throw new Error("unknown collection " + name);
  }

  function resolveServerMs() {
    if (opts.serverNowMs != null) return Number(opts.serverNowMs);
    return Date.now();
  }

  function docRef(collName, id) {
    const docs = collMap(collName);
    const key = String(id);
    const utKey = collName + "/" + key;
    return {
      id: key,
      async get() {
        const data = docs.get(key);
        const updateMs = updateTimes.get(utKey);
        return {
          exists: data != null,
          id: key,
          data: () => (data ? { ...data } : undefined),
          updateTime:
            updateMs != null
              ? { toMillis: () => updateMs }
              : undefined,
        };
      },
      async set(data, setOpts) {
        const patch = { ...(data || {}) };
        if (setOpts && setOpts.merge && docs.has(key)) {
          docs.set(key, { ...docs.get(key), ...patch });
        } else {
          docs.set(key, { ...patch });
        }
        // Mimic Firestore updateTime from the same server clock as createdAt.
        updateTimes.set(utKey, resolveServerMs());
      },
      async update(patch) {
        if (opts.failSentWrite && patch && patch.status === "sent") {
          throw new Error("firestore write failed");
        }
        const cur = docs.get(key);
        if (!cur) throw new Error("missing " + id);
        docs.set(key, { ...cur, ...patch });
        updateTimes.set(utKey, resolveServerMs());
      },
    };
  }

  const collections = {};
  function makeCollection(name) {
    const docs = collMap(name);
    return {
      doc(id) {
        return docRef(name, id);
      },
      where(field, op, value) {
        assert.equal(op, "==");
        return {
          limit(n) {
            return {
              async get() {
                const matches = [];
                for (const [id, data] of docs.entries()) {
                  if (data[field] === value) matches.push({ id, data: { ...data } });
                }
                return {
                  docs: matches.slice(0, n).map((m) => ({
                    id: m.id,
                    ref: docRef(name, m.id),
                    data: () => ({ ...m.data }),
                  })),
                };
              },
            };
          },
          async get() {
            const matches = [];
            for (const [id, data] of docs.entries()) {
              if (data[field] === value) matches.push({ id, data: { ...data } });
            }
            return {
              docs: matches.map((m) => ({
                id: m.id,
                ref: docRef(name, m.id),
                data: () => ({ ...m.data }),
              })),
              get size() {
                return matches.length;
              },
            };
          },
        };
      },
    };
  }
  collections.tickets = makeCollection("tickets");
  collections.replies = makeCollection("replies");
  collections.poller_meta = makeCollection("poller_meta");

  return {
    _tickets: tickets,
    _docs: replies,
    _pollerMeta: pollerMeta,
    collection(name) {
      if (!collections[name]) throw new Error("unknown collection " + name);
      return collections[name];
    },
    async runTransaction(fn) {
      const tx = {
        async get(ref) {
          return ref.get();
        },
        update(ref, patch) {
          // Claims always target replies.
          const cur = replies.get(String(ref.id));
          if (!cur) throw new Error("missing " + ref.id);
          replies.set(String(ref.id), { ...cur, ...patch });
        },
      };
      return fn(tx);
    },
  };
}

function liveDb(replySeed, ticketOverrides, dbOptions) {
  return createMemoryDb(
    {
      tickets: {
        "cw-156949-2": { ...LIVE_TICKET, ...(ticketOverrides || {}) },
      },
      replies: replySeed || {},
    },
    dbOptions
  );
}

describe("reply outbox", () => {
  it("scrubs secrets from error text", () => {
    const s = scrubErrorText(
      new Error("Chatwoot API 401: api_access_token=supersecret Bearer tok123")
    );
    assert.match(s, /redacted/i);
    assert.doesNotMatch(s, /supersecret/);
    assert.doesNotMatch(s, /tok123/);
  });

  it("extracts chatwoot message id shapes", () => {
    assert.equal(extractChatwootMessageId({ id: 99 }), "99");
    assert.equal(extractChatwootMessageId({ message: { id: 12 } }), "12");
    assert.equal(extractChatwootMessageId({ payload: { id: 7 } }), "7");
  });

  it("kill switch: isReplySendEnabled only when KS_REPLY_SEND=1", () => {
    assert.equal(isReplySendEnabled({}), false);
    assert.equal(isReplySendEnabled({ KS_REPLY_SEND: "" }), false);
    assert.equal(isReplySendEnabled({ KS_REPLY_SEND: "0" }), false);
    assert.equal(isReplySendEnabled({ KS_REPLY_SEND: "true" }), false);
    assert.equal(isReplySendEnabled({ KS_REPLY_SEND: "1" }), true);
  });

  it("kill switch: unset/false does not claim or POST; ticks stay quiet", async () => {
    const db = liveDb({
      r0: {
        ticketId: "cw-156949-2",
        conversationId: "999",
        inboxId: "1",
        text: "should not send",
        createdAt: new Date(),
        status: "queued",
      },
    });
    let posts = 0;
    const client = {
      async createOutgoingMessage() {
        posts += 1;
        return { id: 1 };
      },
    };
    const tickLines = [];
    const out = await processQueuedReplies(db, client, {
      log: { info(m) { tickLines.push(m); }, warn() {} },
      env: {},
    });
    assert.equal(out.sendingDisabled, true);
    assert.equal(out.processed, 0);
    assert.equal(posts, 0);
    assert.equal(db._docs.get("r0").status, "queued");
    assert.equal(tickLines.length, 0);

    const startup = [];
    assert.equal(
      announceReplySendStatus({ info(m) { startup.push(m); } }, {}),
      false
    );
    assert.deepEqual(startup, [REPLY_SEND_DISABLED_MSG]);
    // Second tick still quiet.
    const again = [];
    await processQueuedReplies(db, client, {
      log: { info(m) { again.push(m); }, warn() {} },
      env: {},
    });
    assert.equal(again.length, 0);
  });

  it("kill switch: KS_REPLY_SEND=1 allows claim and POST (mock)", async () => {
    const db = liveDb({
      r0b: {
        ticketId: "cw-156949-2",
        conversationId: "999",
        inboxId: "1",
        text: "ok to send",
        createdAt: new Date(),
        status: "queued",
      },
    });
    let posts = 0;
    let postedConv = null;
    const client = {
      async createOutgoingMessage(conversationId) {
        posts += 1;
        postedConv = conversationId;
        return { id: 77 };
      },
    };
    const out = await processQueuedReplies(db, client, {
      log: quietLog,
      env: SEND_ON,
    });
    assert.equal(out.sendingDisabled, undefined);
    assert.equal(posts, 1);
    assert.equal(String(postedConv), "2");
    assert.equal(db._docs.get("r0b").status, "sent");
  });

  it("send-once: transaction claims queued, POSTs once; second pass skips", async () => {
    const db = liveDb({
      r1: {
        ticketId: "cw-156949-2",
        conversationId: "999",
        inboxId: "1",
        text: "Thanks for writing in!",
        createdBy: "AUfBJr1j6ETCdGDndoeRyaZ0LX82",
        createdAt: new Date(),
        status: "queued",
      },
    });
    let posts = 0;
    const client = {
      async createOutgoingMessage(conversationId, text) {
        posts += 1;
        assert.equal(String(conversationId), "2");
        assert.match(text, /Thanks/);
        return { id: 555001 };
      },
    };

    const first = await processQueuedReplies(db, client, { log: quietLog, env: SEND_ON });
    assert.equal(first.processed, 1);
    assert.equal(posts, 1);
    assert.equal(db._docs.get("r1").status, "sent");
    assert.equal(db._docs.get("r1").chatwootMessageId, "555001");
    assert.equal(db._docs.get("r1").conversationId, "2");
    assert.equal(db._docs.get("r1").inboxId, "156949");

    const second = await processQueuedReplies(db, client, { log: quietLog, env: SEND_ON });
    assert.equal(second.processed, 0);
    assert.equal(posts, 1);
  });

  it("live ticket supplies conv/inbox; client ids ignored", async () => {
    const db = liveDb({
      rLive: {
        ticketId: "cw-156949-2",
        conversationId: "client-wrong",
        inboxId: "000",
        text: "hello",
        createdAt: new Date(),
        status: "queued",
      },
    });
    let posts = 0;
    const client = {
      async createOutgoingMessage(conversationId) {
        posts += 1;
        assert.equal(String(conversationId), "2");
        return { id: 1 };
      },
    };
    await processQueuedReplies(db, client, { log: quietLog, env: SEND_ON });
    assert.equal(posts, 1);
    assert.equal(db._docs.get("rLive").conversationId, "2");
    assert.equal(db._docs.get("rLive").inboxId, "156949");
  });

  it("seed origin or unknown inbox → failed_rejected and zero POSTs", async () => {
    const seedDb = createMemoryDb({
      tickets: {
        "seed-1": {
          origin: "seed",
          cw_conversation_id: "2",
          cw_inbox_id: "156949",
        },
      },
      replies: {
        rSeed: {
          ticketId: "seed-1",
          conversationId: "2",
          inboxId: "156949",
          text: "nope",
          createdAt: new Date(),
          status: "queued",
        },
      },
    });
    let posts = 0;
    const client = {
      async createOutgoingMessage() {
        posts += 1;
        return { id: 1 };
      },
    };
    await processQueuedReplies(seedDb, client, { log: quietLog, env: SEND_ON });
    assert.equal(posts, 0);
    assert.equal(seedDb._docs.get("rSeed").status, "failed_rejected");

    const badInbox = createMemoryDb({
      tickets: {
        "cw-x": {
          origin: "live",
          cw_conversation_id: "9",
          cw_inbox_id: "9001",
        },
      },
      replies: {
        rBad: {
          ticketId: "cw-x",
          conversationId: "9",
          inboxId: "9001",
          text: "nope",
          createdAt: new Date(),
          status: "queued",
        },
      },
    });
    await processQueuedReplies(badInbox, client, { log: quietLog, env: SEND_ON });
    assert.equal(posts, 0);
    assert.equal(badInbox._docs.get("rBad").status, "failed_rejected");
  });

  it("4xx → failed; timeout/5xx → unknown; POST ok but sent-write fails → unknown; no second POST", async () => {
    async function runOnce(clientFactory, expectStatus) {
      const db = liveDb({
        rX: {
          ticketId: "cw-156949-2",
          conversationId: "2",
          inboxId: "156949",
          text: "hello",
          createdAt: new Date(),
          status: "queued",
        },
      });
      let posts = 0;
      const client = {
        async createOutgoingMessage(...args) {
          posts += 1;
          return clientFactory(...args);
        },
      };
      await processQueuedReplies(db, client, { log: quietLog, env: SEND_ON });
      assert.equal(db._docs.get("rX").status, expectStatus);
      const second = await processQueuedReplies(db, client, { log: quietLog, env: SEND_ON });
      assert.equal(second.processed, 0);
      assert.equal(posts, 1);
      return db;
    }

    await runOnce(() => {
      const err = new Error("Chatwoot API 422: WhatsApp 24h window closed");
      err.status = 422;
      throw err;
    }, "failed");

    await runOnce(() => {
      const err = new Error("Chatwoot API timeout");
      err.code = "CHATWOOT_TIMEOUT";
      throw err;
    }, "unknown");

    await runOnce(() => {
      const err = new Error("Chatwoot API 503");
      err.status = 503;
      throw err;
    }, "unknown");
  });

  it("POST ok but sent-write fails → unknown; no second POST", async () => {
    const db = liveDb(
      {
        rWrite: {
          ticketId: "cw-156949-2",
          conversationId: "2",
          inboxId: "156949",
          text: "yo",
          createdAt: new Date(),
          status: "queued",
        },
      },
      null,
      { failSentWrite: true }
    );
    let posts = 0;
    const client = {
      async createOutgoingMessage() {
        posts += 1;
        return { id: 42 };
      },
    };

    await processQueuedReplies(db, client, { log: quietLog, env: SEND_ON });
    assert.equal(posts, 1);
    assert.equal(db._docs.get("rWrite").status, "unknown");
    assert.match(db._docs.get("rWrite").error, /may have sent|Chatwoot/i);

    await processQueuedReplies(db, client, { log: quietLog, env: SEND_ON });
    assert.equal(posts, 1);
  });

  it("stale sending docs become unknown on startup and are not POSTed", async () => {
    const db = liveDb({
      rStale: {
        ticketId: "cw-156949-2",
        conversationId: "client-stale-999",
        inboxId: "0",
        text: "in flight",
        status: "sending",
        // Fresh claimedAt would be just-under age threshold; startup reclaimAll
        // still moves leftovers to unknown (previous process is dead).
        claimedAt: new Date(1_700_000_000_000),
      },
    });
    let posts = 0;
    const client = {
      async createOutgoingMessage() {
        posts += 1;
        return { id: 1 };
      },
    };
    const lines = [];
    const out = await reclaimStaleSending(db, {
      log: { info() {}, warn(m) { lines.push(m); } },
      reclaimAll: true,
      startup: true,
      nowMs: 1_700_000_000_000,
    });
    assert.equal(out.reclaimed, 1);
    assert.equal(db._docs.get("rStale").status, "unknown");
    assert.equal(db._docs.get("rStale").error, UNKNOWN_COPY);
    // Reclaim backfills ticket-derived ids (not the forged client values).
    assert.equal(db._docs.get("rStale").conversationId, "2");
    assert.equal(db._docs.get("rStale").inboxId, "156949");
    assert.ok(lines.some((l) => /stale sending/.test(l) && /rStale/.test(l)));

    await processQueuedReplies(db, client, { log: quietLog, env: SEND_ON });
    assert.equal(posts, 0);
  });

  it("age reclaim: just-under threshold stays sending; at boundary is reclaimed", async () => {
    // Inclusive boundary: reclaim when claimedAt <= nowMs - staleMs.
    const nowMs = 1_700_000_000_000;
    const staleMs = STALE_SENDING_MS;
    const justUnder = new Date(nowMs - staleMs + 1);
    const atBoundary = new Date(nowMs - staleMs);

    const dbUnder = liveDb({
      rFresh: {
        ticketId: "cw-156949-2",
        conversationId: "2",
        inboxId: "156949",
        text: "just under",
        status: "sending",
        claimedAt: justUnder,
      },
    });
    const under = await reclaimStaleSending(dbUnder, {
      log: quietLog,
      nowMs,
      staleMs,
    });
    assert.equal(under.reclaimed, 0);
    assert.equal(dbUnder._docs.get("rFresh").status, "sending");

    const dbOver = liveDb({
      rOld: {
        ticketId: "cw-156949-2",
        conversationId: "client-old-999",
        inboxId: "0",
        text: "at boundary",
        status: "sending",
        claimedAt: atBoundary,
      },
    });
    let posts = 0;
    const client = {
      async createOutgoingMessage() {
        posts += 1;
        return { id: 1 };
      },
    };
    const over = await reclaimStaleSending(dbOver, {
      log: quietLog,
      nowMs,
      staleMs,
    });
    assert.equal(over.reclaimed, 1);
    assert.equal(dbOver._docs.get("rOld").status, "unknown");
    assert.equal(dbOver._docs.get("rOld").error, UNKNOWN_COPY);
    assert.equal(dbOver._docs.get("rOld").conversationId, "2");
    assert.equal(dbOver._docs.get("rOld").inboxId, "156949");

    await processQueuedReplies(dbOver, client, { log: quietLog, env: SEND_ON });
    assert.equal(posts, 0);
  });

  it("at most one queued/sending/unknown per ticket; extras failed_rejected, no POST", async () => {
    const db = liveDb({
      rOld: {
        ticketId: "cw-156949-2",
        conversationId: "2",
        inboxId: "156949",
        text: "first",
        status: "unknown",
      },
      rNew: {
        ticketId: "cw-156949-2",
        conversationId: "2",
        inboxId: "156949",
        text: "second",
        createdAt: new Date(),
        status: "queued",
      },
    });
    let posts = 0;
    const client = {
      async createOutgoingMessage() {
        posts += 1;
        return { id: 1 };
      },
    };
    await processQueuedReplies(db, client, { log: quietLog, env: SEND_ON });
    assert.equal(posts, 0);
    assert.equal(db._docs.get("rNew").status, "failed_rejected");
    assert.equal(db._docs.get("rOld").status, "unknown");
  });

  it("conversation rate limit rejects extras within window (no POST)", async () => {
    const now = Date.now();
    const db = liveDb({
      rPrev: {
        ticketId: "cw-other",
        conversationId: "2",
        inboxId: "156949",
        text: "earlier",
        status: "sent",
        sentAt: new Date(now - 60 * 1000),
      },
      rNext: {
        ticketId: "cw-156949-2",
        conversationId: "2",
        inboxId: "156949",
        text: "too soon",
        createdAt: new Date(),
        status: "queued",
      },
    });
    // Rate limit looks up by conversationId on replies; ticket for rNext is live.
    db._tickets.set("cw-other", {
      origin: "live",
      cw_conversation_id: "2",
      cw_inbox_id: "156949",
    });
    let posts = 0;
    const client = {
      async createOutgoingMessage() {
        posts += 1;
        return { id: 1 };
      },
    };
    await processQueuedReplies(db, client, {
      log: quietLog,
      env: SEND_ON,
      nowMs: now,
    });
    assert.equal(posts, 0);
    assert.equal(db._docs.get("rNext").status, "failed_rejected");
    assert.match(db._docs.get("rNext").error, /rate limit/i);
    assert.ok(CONVERSATION_RATE_LIMIT_MS >= 60 * 1000);
  });

  it("claimQueuedReply is a no-op when status is not queued", async () => {
    const db = liveDb({
      r3: { status: "sending", text: "x", conversationId: "1", ticketId: "cw-156949-2" },
    });
    const claimed = await claimQueuedReply(db, "r3");
    assert.equal(claimed, null);
  });

  it("rate limit uses ticket conversationId even when client forged the reply field", async () => {
    const now = Date.now();
    const db = liveDb({
      rPrior: {
        ticketId: "cw-156949-2",
        conversationId: "2",
        inboxId: "156949",
        text: "earlier",
        status: "sent",
        sentAt: new Date(now - 60 * 1000),
      },
      rForged: {
        ticketId: "cw-156949-2",
        conversationId: "client-forged-999",
        inboxId: "0",
        text: "too soon",
        createdAt: new Date(),
        status: "queued",
      },
    });
    let posts = 0;
    const client = {
      async createOutgoingMessage() {
        posts += 1;
        return { id: 1 };
      },
    };
    await processQueuedReplies(db, client, {
      log: quietLog,
      env: SEND_ON,
      nowMs: now,
    });
    assert.equal(posts, 0);
    assert.equal(db._docs.get("rForged").status, "failed_rejected");
    assert.match(db._docs.get("rForged").error, /rate limit/i);
    // Ticket ids written in the claim transaction even on reject path.
    assert.equal(db._docs.get("rForged").conversationId, "2");
    assert.equal(db._docs.get("rForged").inboxId, "156949");
  });

  it("QC repro: unknown with client conv 999999 still caps another ticket on real conv 2", async () => {
    const now = Date.now();
    const db = createMemoryDb({
      tickets: {
        "ticket-A": {
          origin: "live",
          cw_conversation_id: "2",
          cw_inbox_id: "156949",
        },
        "ticket-B": {
          origin: "live",
          cw_conversation_id: "2",
          cw_inbox_id: "156949",
        },
      },
      replies: {
        rA: {
          ticketId: "ticket-A",
          conversationId: "999999",
          inboxId: "0",
          text: "prior unknown",
          status: "unknown",
          unknownAt: new Date(now - 30 * 1000),
        },
        rB: {
          ticketId: "ticket-B",
          conversationId: "client-B",
          inboxId: "0",
          text: "should not post",
          createdAt: new Date(),
          status: "queued",
        },
      },
    });
    let posts = 0;
    const client = {
      async createOutgoingMessage() {
        posts += 1;
        return { id: 1 };
      },
    };
    await processQueuedReplies(db, client, {
      log: quietLog,
      env: SEND_ON,
      nowMs: now,
    });
    assert.equal(posts, 0);
    assert.equal(db._docs.get("rB").status, "failed_rejected");
    assert.match(db._docs.get("rB").error, /rate limit/i);
    // Claim wrote ticket-derived ids on B before the cap check.
    assert.equal(db._docs.get("rB").conversationId, "2");
    assert.equal(db._docs.get("rB").inboxId, "156949");
    // A still has the forged client id (already unknown; reclaim would backfill).
    assert.equal(db._docs.get("rA").conversationId, "999999");
  });

  it("claim writes ticket ids in the same transaction; missing ticket → failed_rejected", async () => {
    const db = createMemoryDb({
      tickets: {},
      replies: {
        rMiss: {
          ticketId: "missing-ticket",
          conversationId: "999",
          inboxId: "1",
          text: "nope",
          createdAt: new Date(),
          status: "queued",
        },
      },
    });
    const claimed = await claimQueuedReply(db, "rMiss");
    assert.equal(claimed.rejected, true);
    assert.equal(db._docs.get("rMiss").status, "failed_rejected");
    assert.equal(db._docs.get("rMiss").conversationId, "999");
  });

  it("completeReplySend records sent id on success using ticket conv", async () => {
    const db = liveDb({
      r4: {
        status: "sending",
        text: "yo",
        conversationId: "client-ignored",
        inboxId: "0",
        ticketId: "cw-156949-2",
      },
    });
    const client = {
      async createOutgoingMessage(conversationId, text) {
        assert.equal(String(conversationId), "2");
        assert.equal(text, "yo");
        return { id: 42 };
      },
    };
    const out = await completeReplySend(db, client, {
      id: "r4",
      conversationId: "client-ignored",
      inboxId: "0",
      ticketId: "cw-156949-2",
      text: "yo",
    });
    assert.equal(out.ok, true);
    assert.equal(db._docs.get("r4").status, "sent");
    assert.equal(db._docs.get("r4").chatwootMessageId, "42");
  });

  it("resolveMaxQueuedAgeMs accepts 1 and 600000; rejects out-of-range with warn+default", () => {
    const warns = [];
    const log = {
      info() {},
      warn(msg) {
        warns.push(String(msg));
      },
    };

    assert.equal(resolveMaxQueuedAgeMs({ maxQueuedAgeMs: 1, log }, {}), 1);
    assert.equal(
      resolveMaxQueuedAgeMs({ maxQueuedAgeMs: DEFAULT_MAX_QUEUED_AGE_MS, log }, {}),
      DEFAULT_MAX_QUEUED_AGE_MS
    );
    assert.equal(warns.length, 0);

    const invalidOptions = [
      0,
      600001,
      9999999999999,
      -1,
      "nope",
      "",
      NaN,
      Infinity,
      -Infinity,
    ];
    for (const v of invalidOptions) {
      warns.length = 0;
      // Invalid option must not fall through to a valid env override.
      assert.equal(
        resolveMaxQueuedAgeMs({ maxQueuedAgeMs: v, log }, { KS_REPLY_QUEUED_MAX_AGE_MS: "1" }),
        DEFAULT_MAX_QUEUED_AGE_MS,
        "option " + String(v)
      );
      assert.equal(warns.length, 1, "warn for option " + String(v));
      assert.match(warns[0], /\[reply-outbox\].*rejected/);
      assert.match(warns[0], /600000/);
    }

    const invalidEnv = [0, 600001, 9999999999999, -1, "nope", NaN, Infinity, -Infinity];
    for (const v of invalidEnv) {
      warns.length = 0;
      assert.equal(
        resolveMaxQueuedAgeMs({ log }, { KS_REPLY_QUEUED_MAX_AGE_MS: v }),
        DEFAULT_MAX_QUEUED_AGE_MS,
        "env " + String(v)
      );
      assert.equal(warns.length, 1, "warn for env " + String(v));
      assert.match(warns[0], /\[reply-outbox\].*rejected/);
    }

    warns.length = 0;
    assert.equal(resolveMaxQueuedAgeMs({ log }, {}), DEFAULT_MAX_QUEUED_AGE_MS);
    assert.equal(
      resolveMaxQueuedAgeMs({ log }, { KS_REPLY_QUEUED_MAX_AGE_MS: "   " }),
      DEFAULT_MAX_QUEUED_AGE_MS
    );
    assert.equal(
      resolveMaxQueuedAgeMs({ log }, { KS_REPLY_QUEUED_MAX_AGE_MS: "" }),
      DEFAULT_MAX_QUEUED_AGE_MS
    );
    assert.equal(warns.length, 0);

    assert.equal(
      resolveMaxQueuedAgeMs({ log }, { KS_REPLY_QUEUED_MAX_AGE_MS: "1" }),
      1
    );
    assert.equal(
      resolveMaxQueuedAgeMs(
        { log },
        { KS_REPLY_QUEUED_MAX_AGE_MS: String(DEFAULT_MAX_QUEUED_AGE_MS) }
      ),
      DEFAULT_MAX_QUEUED_AGE_MS
    );
  });

  it("oversized KS_REPLY_QUEUED_MAX_AGE_MS falls back to 10m; older reply expires", async () => {
    const nowMs = 1_700_000_000_000;
    const db = liveDb({
      rOverEnv: {
        ticketId: "cw-156949-2",
        conversationId: "999",
        inboxId: "1",
        text: "11m old",
        status: "queued",
        // Older than default 10m, but would be "fresh" if a huge env max were honored.
        createdAt: new Date(nowMs - DEFAULT_MAX_QUEUED_AGE_MS - 60_000),
      },
    });
    let posts = 0;
    const warns = [];
    const client = {
      async createOutgoingMessage() {
        posts += 1;
        return { id: 1 };
      },
    };
    const out = await processQueuedReplies(db, client, {
      log: {
        info() {},
        warn(msg) {
          warns.push(String(msg));
        },
      },
      env: { ...SEND_ON, KS_REPLY_QUEUED_MAX_AGE_MS: "9999999999999" },
      nowMs,
    });
    assert.equal(posts, 0);
    assert.equal(db._docs.get("rOverEnv").status, "expired");
    assert.equal(out.results[0].expired, true);
    assert.ok(warns.some((m) => /rejected KS_REPLY_QUEUED_MAX_AGE_MS/.test(m)));
  });

  it("queued older than max age expires; client.post is not called", async () => {
    const nowMs = 1_700_000_000_000;
    const maxAge = DEFAULT_MAX_QUEUED_AGE_MS;
    const db = liveDb({
      rOld: {
        ticketId: "cw-156949-2",
        conversationId: "999",
        inboxId: "1",
        text: "too old",
        status: "queued",
        createdAt: new Date(nowMs - maxAge - 1),
      },
    });
    let posts = 0;
    const client = {
      async createOutgoingMessage() {
        posts += 1;
        return { id: 1 };
      },
    };
    const out = await processQueuedReplies(db, client, {
      log: quietLog,
      env: SEND_ON,
      nowMs,
      maxQueuedAgeMs: maxAge,
    });
    assert.equal(posts, 0);
    assert.equal(db._docs.get("rOld").status, "expired");
    assert.equal(out.results[0].expired, true);
    // Expired is terminal: a second pass does not POST or reclaim to queued.
    await processQueuedReplies(db, client, {
      log: quietLog,
      env: SEND_ON,
      nowMs: nowMs + 1000,
      maxQueuedAgeMs: maxAge,
    });
    assert.equal(posts, 0);
    assert.equal(db._docs.get("rOld").status, "expired");
  });

  it("queued younger than max age is claimed and sent", async () => {
    const nowMs = 1_700_000_000_000;
    const maxAge = DEFAULT_MAX_QUEUED_AGE_MS;
    const db = liveDb({
      rYoung: {
        ticketId: "cw-156949-2",
        conversationId: "999",
        inboxId: "1",
        text: "fresh",
        status: "queued",
        createdAt: new Date(nowMs - maxAge + 1),
      },
    });
    let posts = 0;
    const client = {
      async createOutgoingMessage() {
        posts += 1;
        return { id: 88 };
      },
    };
    await processQueuedReplies(db, client, {
      log: quietLog,
      env: SEND_ON,
      nowMs,
      maxQueuedAgeMs: maxAge,
    });
    assert.equal(posts, 1);
    assert.equal(db._docs.get("rYoung").status, "sent");
  });

  it("queued at exact max-age boundary expires (age >= max)", async () => {
    const nowMs = 1_700_000_000_000;
    const maxAge = DEFAULT_MAX_QUEUED_AGE_MS;
    const db = liveDb({
      rEdge: {
        ticketId: "cw-156949-2",
        conversationId: "999",
        inboxId: "1",
        text: "boundary",
        status: "queued",
        createdAt: new Date(nowMs - maxAge),
      },
    });
    let posts = 0;
    const client = {
      async createOutgoingMessage() {
        posts += 1;
        return { id: 1 };
      },
    };
    await processQueuedReplies(db, client, {
      log: quietLog,
      env: SEND_ON,
      nowMs,
      maxQueuedAgeMs: maxAge,
    });
    assert.equal(posts, 0);
    assert.equal(db._docs.get("rEdge").status, "expired");
  });

  it("queued with missing createdAt is not sent (fail closed → expired)", async () => {
    const db = liveDb({
      rNoAt: {
        ticketId: "cw-156949-2",
        conversationId: "999",
        inboxId: "1",
        text: "no timestamp",
        status: "queued",
        // intentionally no createdAt
      },
    });
    // The fixture helper may have injected createdAt; strip it for this case.
    {
      const cur = db._docs.get("rNoAt");
      delete cur.createdAt;
      db._docs.set("rNoAt", cur);
    }
    let posts = 0;
    const client = {
      async createOutgoingMessage() {
        posts += 1;
        return { id: 1 };
      },
    };
    await processQueuedReplies(db, client, {
      log: quietLog,
      env: SEND_ON,
      nowMs: Date.now(),
    });
    assert.equal(posts, 0);
    assert.equal(db._docs.get("rNoAt").status, "expired");
  });

  it("kill switch still skips claim/expire when sending is off", async () => {
    const nowMs = 1_700_000_000_000;
    const db = liveDb({
      rStaleOff: {
        ticketId: "cw-156949-2",
        conversationId: "999",
        inboxId: "1",
        text: "stale while off",
        status: "queued",
        createdAt: new Date(nowMs - DEFAULT_MAX_QUEUED_AGE_MS - 60_000),
      },
    });
    let posts = 0;
    const client = {
      async createOutgoingMessage() {
        posts += 1;
        return { id: 1 };
      },
    };
    const out = await processQueuedReplies(db, client, {
      log: quietLog,
      env: {},
      nowMs,
    });
    assert.equal(out.sendingDisabled, true);
    assert.equal(posts, 0);
    assert.equal(db._docs.get("rStaleOff").status, "queued");
  });

  it("fast poller clock does not expire a fresh reply (uses serverNowMs)", async () => {
    const serverNow = 1_700_000_000_000;
    const maxAge = DEFAULT_MAX_QUEUED_AGE_MS;
    // Poller wall clock is ~1h ahead of Firestore server time.
    const skewedClock = () => serverNow + 60 * 60 * 1000;
    const db = liveDb({
      rFreshSkew: {
        ticketId: "cw-156949-2",
        conversationId: "999",
        inboxId: "1",
        text: "fresh under server clock",
        status: "queued",
        // Created just before server now — well under max age on server time,
        // but "expired" if the fast local clock were used.
        createdAt: new Date(serverNow - 60_000),
      },
    });
    let posts = 0;
    const client = {
      async createOutgoingMessage() {
        posts += 1;
        return { id: 501 };
      },
    };
    // Sanity: skewed local clock alone would expire (age ≈ 1h+).
    assert.ok(skewedClock() - (serverNow - 60_000) >= maxAge);
    await processQueuedReplies(db, client, {
      log: quietLog,
      env: SEND_ON,
      clock: skewedClock,
      serverNowMs: serverNow,
      maxQueuedAgeMs: maxAge,
    });
    assert.equal(posts, 1);
    assert.equal(db._docs.get("rFreshSkew").status, "sent");
  });

  it("slow poller clock still expires a server-stale reply (uses serverNowMs)", async () => {
    const serverNow = 1_700_000_000_000;
    const maxAge = DEFAULT_MAX_QUEUED_AGE_MS;
    // Poller wall clock is ~1h behind Firestore server time.
    const skewedClock = () => serverNow - 60 * 60 * 1000;
    const createdAt = serverNow - maxAge - 1;
    const db = liveDb({
      rStaleSkew: {
        ticketId: "cw-156949-2",
        conversationId: "999",
        inboxId: "1",
        text: "stale on server",
        status: "queued",
        createdAt: new Date(createdAt),
      },
    });
    let posts = 0;
    const client = {
      async createOutgoingMessage() {
        posts += 1;
        return { id: 1 };
      },
    };
    // Sanity: slow local clock alone would treat this as fresh.
    assert.ok(skewedClock() - createdAt < maxAge);
    await processQueuedReplies(db, client, {
      log: quietLog,
      env: SEND_ON,
      clock: skewedClock,
      serverNowMs: serverNow,
      maxQueuedAgeMs: maxAge,
    });
    assert.equal(posts, 0);
    assert.equal(db._docs.get("rStaleSkew").status, "expired");
  });

  it("readFirestoreServerNowMs uses sentinel updateTime from memory db", async () => {
    const serverNow = 1_700_000_123_456;
    const db = createMemoryDb({}, { serverNowMs: serverNow });
    const ms = await readFirestoreServerNowMs(db);
    assert.equal(ms, serverNow);
    assert.ok(db._pollerMeta.has(POLLER_CLOCK_DOC));
    // Prefer updateTime; helper must not require a real Firestore.
    assert.equal(resolveNowMs({ serverNowMs: serverNow, clock: () => 0 }), serverNow);
  });

  it("delivery sync: failed Chatwoot message records deliveryStatus+error; no re-POST", async () => {
    const nowMs = 1_700_000_000_000;
    const db = liveDb({
      rFail: {
        ticketId: "cw-156949-2",
        conversationId: "2",
        inboxId: "156949",
        text: "hello",
        status: "sent",
        chatwootMessageId: "999267814",
        sentAt: new Date(nowMs - 60_000),
      },
    });
    let posts = 0;
    let gets = 0;
    const client = {
      async createOutgoingMessage() {
        posts += 1;
        return { id: 1 };
      },
      async getMessage(conversationId, messageId) {
        gets += 1;
        assert.equal(String(conversationId), "2");
        assert.equal(String(messageId), "999267814");
        return {
          id: 999267814,
          status: "failed",
          content_attributes: { external_error: "Authentication Error" },
        };
      },
    };
    const out = await syncSentReplyDelivery(db, client, {
      log: quietLog,
      nowMs,
      deliveryLookbackMs: DEFAULT_DELIVERY_LOOKBACK_MS,
    });
    assert.equal(posts, 0);
    assert.equal(gets, 1);
    assert.equal(out.updated, 1);
    assert.equal(db._docs.get("rFail").status, "sent");
    assert.equal(db._docs.get("rFail").deliveryStatus, "failed");
    assert.match(db._docs.get("rFail").deliveryError, /Authentication Error/);

    // Terminal failed: no second fetch or write.
    const again = await syncSentReplyDelivery(db, client, {
      log: quietLog,
      nowMs: nowMs + 1000,
    });
    assert.equal(gets, 1);
    assert.equal(again.checked, 0);
  });

  it("delivery sync: list-endpoint failed+external_error writes deliveryStatus; no POST", async () => {
    const nowMs = 1_700_000_000_000;
    const db = liveDb({
      rListFail: {
        ticketId: "cw-156950-1",
        conversationId: "1",
        inboxId: "156950",
        text: "25Tk1nI2pvOIDIG6PiiN",
        status: "sent",
        chatwootMessageId: "999267814",
        sentAt: new Date(nowMs - 60_000),
      },
    });
    let posts = 0;
    const paths = [];
    const fetchImpl = async (url, init) => {
      const u = new URL(url);
      paths.push(u.pathname + u.search);
      if (init && init.method === "POST") {
        posts += 1;
        return {
          ok: true,
          async json() {
            return { id: 1 };
          },
          async text() {
            return "";
          },
        };
      }
      assert.match(u.pathname, /\/conversations\/1\/messages$/);
      assert.doesNotMatch(u.pathname, /\/messages\/999267814/);
      return {
        ok: true,
        async json() {
          return {
            payload: [
              {
                id: 999267814,
                status: "failed",
                content_attributes: { external_error: "Authentication Error" },
              },
            ],
          };
        },
        async text() {
          return "";
        },
      };
    };
    const client = createChatwootClient({
      env: { CHATWOOT_API_TOKEN: "test-token-not-real" },
      fetchImpl,
    });
    const origCreate = client.createOutgoingMessage.bind(client);
    client.createOutgoingMessage = async (...args) => {
      posts += 1;
      return origCreate(...args);
    };
    const out = await syncSentReplyDelivery(db, client, {
      log: quietLog,
      nowMs,
      deliveryLookbackMs: DEFAULT_DELIVERY_LOOKBACK_MS,
    });
    assert.equal(posts, 0);
    assert.equal(out.updated, 1);
    assert.equal(db._docs.get("rListFail").status, "sent");
    assert.equal(db._docs.get("rListFail").deliveryStatus, "failed");
    assert.match(db._docs.get("rListFail").deliveryError, /Authentication Error/);
    assert.ok(paths.some((p) => /\/conversations\/1\/messages/.test(p)));
    assert.ok(paths.every((p) => !/\/messages\/999267814/.test(p)));
  });

  it("delivery sync: missing message leaves doc unchanged (no fake sent/failed)", async () => {
    const nowMs = 1_700_000_000_000;
    const db = liveDb({
      rMissing: {
        ticketId: "cw-156950-1",
        conversationId: "1",
        inboxId: "156950",
        text: "hello",
        status: "sent",
        chatwootMessageId: "404404",
        sentAt: new Date(nowMs - 60_000),
      },
    });
    const warnings = [];
    const fetchImpl = async (url) => {
      const u = new URL(url);
      assert.match(u.pathname, /\/conversations\/1\/messages$/);
      return {
        ok: true,
        async json() {
          return { payload: [{ id: 1, status: "sent" }] };
        },
        async text() {
          return "";
        },
      };
    };
    const client = createChatwootClient({
      env: { CHATWOOT_API_TOKEN: "test-token-not-real" },
      fetchImpl,
    });
    const out = await syncSentReplyDelivery(db, client, {
      log: {
        info() {},
        warn(msg) {
          warnings.push(String(msg));
        },
      },
      nowMs,
    });
    assert.equal(out.updated, 0);
    assert.equal(out.results[0].ok, false);
    assert.equal(db._docs.get("rMissing").status, "sent");
    assert.equal(db._docs.get("rMissing").deliveryStatus, undefined);
    assert.match(warnings.join("\n"), /delivery check failed/);
  });

  it("delivery sync: delivered and read are recorded; read is terminal", async () => {
    const nowMs = 1_700_000_000_000;
    const db = liveDb({
      rProg: {
        ticketId: "cw-156949-2",
        conversationId: "2",
        inboxId: "156949",
        text: "hello",
        status: "sent",
        chatwootMessageId: "42",
        sentAt: new Date(nowMs - 30_000),
      },
    });
    let status = "delivered";
    let gets = 0;
    const client = {
      async getMessage() {
        gets += 1;
        return { id: 42, status };
      },
    };
    await syncSentReplyDelivery(db, client, { log: quietLog, nowMs });
    assert.equal(db._docs.get("rProg").deliveryStatus, "delivered");
    assert.equal(gets, 1);

    status = "read";
    await syncSentReplyDelivery(db, client, { log: quietLog, nowMs: nowMs + 1 });
    assert.equal(db._docs.get("rProg").deliveryStatus, "read");
    assert.equal(gets, 2);

    await syncSentReplyDelivery(db, client, { log: quietLog, nowMs: nowMs + 2 });
    assert.equal(gets, 2);
  });

  it("delivery sync: unchanged sent status skips the write", async () => {
    const nowMs = 1_700_000_000_000;
    const db = liveDb({
      rSame: {
        ticketId: "cw-156949-2",
        conversationId: "2",
        inboxId: "156949",
        text: "hello",
        status: "sent",
        chatwootMessageId: "7",
        deliveryStatus: "sent",
        deliveryError: "",
        sentAt: new Date(nowMs - 10_000),
      },
    });
    const client = {
      async getMessage() {
        return { id: 7, status: "sent" };
      },
    };
    const before = { ...db._docs.get("rSame") };
    const out = await syncSentReplyDelivery(db, client, { log: quietLog, nowMs });
    assert.equal(out.results[0].unchanged, true);
    assert.equal(db._docs.get("rSame").deliveryCheckedAt, before.deliveryCheckedAt);
    assert.deepEqual(
      { ...db._docs.get("rSame") },
      before
    );
  });

  it("delivery sync: replies older than lookback are not checked", async () => {
    const nowMs = 1_700_000_000_000;
    const db = liveDb({
      rOld: {
        ticketId: "cw-156949-2",
        conversationId: "2",
        inboxId: "156949",
        text: "old",
        status: "sent",
        chatwootMessageId: "1",
        sentAt: new Date(nowMs - DEFAULT_DELIVERY_LOOKBACK_MS - 1),
      },
    });
    let gets = 0;
    const client = {
      async getMessage() {
        gets += 1;
        return { id: 1, status: "failed" };
      },
    };
    const out = await syncSentReplyDelivery(db, client, {
      log: quietLog,
      nowMs,
      deliveryLookbackMs: DEFAULT_DELIVERY_LOOKBACK_MS,
    });
    assert.equal(gets, 0);
    assert.equal(out.checked, 0);
    assert.equal(db._docs.get("rOld").deliveryStatus, undefined);
  });

  it("delivery sync: PAGE_CAP marks unknown-stale; status stays sent; no POST", async () => {
    const nowMs = 1_700_000_000_000;
    const db = liveDb({
      rCap: {
        ticketId: "cw-156949-2",
        conversationId: "2",
        inboxId: "156949",
        text: "deep history",
        status: "sent",
        chatwootMessageId: "999",
        sentAt: new Date(nowMs - 60_000),
      },
    });
    let posts = 0;
    const client = {
      async createOutgoingMessage() {
        posts += 1;
        return { id: 1 };
      },
      async getMessage() {
        const err = new Error("Chatwoot message page cap (50)");
        err.code = "CHATWOOT_MESSAGE_PAGE_CAP";
        throw err;
      },
    };
    const out = await syncSentReplyDelivery(db, client, { log: quietLog, nowMs });
    assert.equal(posts, 0);
    assert.equal(out.updated, 1);
    assert.equal(db._docs.get("rCap").status, "sent");
    assert.equal(db._docs.get("rCap").deliveryStatus, "unknown-stale");
    assert.match(db._docs.get("rCap").deliveryError, /page cap/i);
    assert.ok(db._docs.get("rCap").deliveryCheckedAt);
    assert.equal(out.results[0].pageCap, true);
    assert.equal(DELIVERY_PAGE_CAP_COPY.includes("page cap"), true);
  });

  it("delivery sync: unknown-stale is terminal; second tick skips getMessage and write", async () => {
    const nowMs = 1_700_000_000_000;
    const checkedAt = new Date(nowMs - 5_000);
    const db = liveDb({
      rStale: {
        ticketId: "cw-156949-2",
        conversationId: "2",
        inboxId: "156949",
        text: "deep history",
        status: "sent",
        chatwootMessageId: "999",
        deliveryStatus: "unknown-stale",
        deliveryError: DELIVERY_PAGE_CAP_COPY,
        deliveryCheckedAt: checkedAt,
        sentAt: new Date(nowMs - 60_000),
      },
    });
    let posts = 0;
    let gets = 0;
    const client = {
      async createOutgoingMessage() {
        posts += 1;
        return { id: 1 };
      },
      async getMessage() {
        gets += 1;
        const err = new Error("Chatwoot message page cap (50)");
        err.code = "CHATWOOT_MESSAGE_PAGE_CAP";
        throw err;
      },
    };
    const before = { ...db._docs.get("rStale") };
    const out = await syncSentReplyDelivery(db, client, {
      log: quietLog,
      nowMs,
      deliveryLookbackMs: DEFAULT_DELIVERY_LOOKBACK_MS,
    });
    assert.equal(posts, 0);
    assert.equal(gets, 0);
    assert.equal(out.checked, 0);
    assert.equal(out.updated, 0);
    assert.equal(db._docs.get("rStale").status, "sent");
    assert.equal(db._docs.get("rStale").deliveryStatus, "unknown-stale");
    assert.deepEqual({ ...db._docs.get("rStale") }, before);
  });
});
