"use strict";

const assert = require("node:assert/strict");
const { describe, it } = require("node:test");

const { createBoardStore } = require("../lib/board-store");
const { createChatwootPoller, conversationToPayload, parseRetryAfterMs } = require("../lib/chatwoot-poller");

const quietLog = { info() {}, warn() {}, error() {} };

function okFetch(payload) {
  return async () => ({
    ok: true,
    async json() {
      return { data: { payload } };
    },
    async text() {
      return "";
    },
  });
}

describe("chatwoot poller", () => {
  it("fails closed when token unset (no start loop)", () => {
    const store = createBoardStore();
    const poller = createChatwootPoller(store, { env: {} });
    assert.equal(poller.enabled, false);
    const result = poller.start();
    assert.equal(result.ok, false);
    assert.equal(result.error, "CHATWOOT_TOKEN_MISSING");
  });

  it("tick upserts conversations from API list via shared ingest", async () => {
    const store = createBoardStore();
    const fetchImpl = okFetch([
      {
        id: 61001,
        inbox_id: 156878,
        status: "open",
        labels: ["lead-messenger"],
        created_at: 1730000400,
        meta: { sender: { name: "Poll Demo" } },
        messages: [
          {
            id: 81001,
            content: "poller fixture message",
            message_type: 0,
            created_at: 1730000401,
          },
        ],
      },
    ]);

    const poller = createChatwootPoller(store, {
      env: { CHATWOOT_API_TOKEN: "test-token-not-real" },
      fetchImpl,
      log: quietLog,
    });
    assert.equal(poller.enabled, true);
    const result = await poller.tick();
    assert.equal(result.ok, true);
    assert.equal(result.upserted, 1);
    assert.equal(store.snapshot().cards[0].channel, "messenger");
    assert.equal(store.snapshot().cards[0].cw_conversation_id, "61001");
    assert.equal(store.snapshot().cards[0].id, "cw-156878-61001");
  });

  it("conversationToPayload wraps list items for ingest", () => {
    const payload = conversationToPayload({
      id: 1,
      inbox_id: 9001,
      meta: { sender: { name: "X" } },
      messages: [{ id: 2, content: "hi", message_type: 0 }],
    });
    assert.equal(payload.conversation.id, 1);
    assert.equal(payload.message.content, "hi");
  });

  it("tick upserts via Channel::* when inbox id is not in map", async () => {
    const store = createBoardStore();
    const fetchImpl = okFetch([
      {
        id: 61002,
        inbox_id: 777002,
        status: "open",
        created_at: 1730000600,
        meta: {
          sender: { name: "IG Live" },
          channel: "Channel::Instagram",
        },
        messages: [
          {
            id: 81002,
            content: "ig live message",
            message_type: 0,
            created_at: 1730000601,
          },
        ],
      },
    ]);

    const poller = createChatwootPoller(store, {
      env: { CHATWOOT_API_TOKEN: "test-token-not-real" },
      fetchImpl,
      log: quietLog,
    });
    const result = await poller.tick();
    assert.equal(result.ok, true);
    assert.equal(result.upserted, 1);
    assert.equal(store.snapshot().cards[0].channel, "instagram");
    assert.equal(store.snapshot().cards[0].origin, "live");
  });

  it("skips overlapping ticks while one is in flight", async () => {
    const store = createBoardStore();
    let release;
    const gate = new Promise((resolve) => {
      release = resolve;
    });
    let calls = 0;
    const fetchImpl = async () => {
      calls += 1;
      await gate;
      return {
        ok: true,
        async json() {
          return { data: { payload: [] } };
        },
        async text() {
          return "";
        },
      };
    };
    const poller = createChatwootPoller(store, {
      env: { CHATWOOT_API_TOKEN: "test-token-not-real" },
      fetchImpl,
      log: quietLog,
    });
    const first = poller.tick();
    const skipped = await poller.tick();
    assert.equal(skipped.skipped, true);
    release();
    const done = await first;
    assert.equal(done.ok, true);
    assert.equal(calls, 1);
  });

  it("handles HTTP 429 Retry-After with increasing backoff without crashing", async () => {
    const store = createBoardStore();
    const sleeps = [];
    let round = 0;
    const fetchImpl = async () => {
      round += 1;
      if (round <= 2) {
        return {
          ok: false,
          status: 429,
          headers: {
            get(name) {
              return name.toLowerCase() === "retry-after" ? (round === 1 ? "1" : "2") : null;
            },
          },
          async text() {
            return "rate limited";
          },
        };
      }
      return {
        ok: true,
        async json() {
          return { data: { payload: [] } };
        },
        async text() {
          return "";
        },
      };
    };
    const poller = createChatwootPoller(store, {
      env: { CHATWOOT_API_TOKEN: "test-token-not-real" },
      fetchImpl,
      log: quietLog,
      sleep: async (ms) => {
        sleeps.push(ms);
      },
    });
    const r1 = await poller.tick();
    assert.equal(r1.status, 429);
    assert.equal(r1.backoffMs, 1000);
    const r2 = await poller.tick();
    assert.equal(r2.status, 429);
    assert.ok(r2.backoffMs >= 2000);
    assert.ok(sleeps[1] >= sleeps[0]);
    assert.equal(parseRetryAfterMs("3", 1000), 3000);
  });

  it("backs off on HTTP 503 like 429 without crashing the interval loop", async () => {
    const store = createBoardStore();
    const sleeps = [];
    let round = 0;
    const fetchImpl = async () => {
      round += 1;
      if (round === 1) {
        return {
          ok: false,
          status: 503,
          headers: {
            get(name) {
              return name.toLowerCase() === "retry-after" ? "1" : null;
            },
          },
          async text() {
            return "unavailable";
          },
        };
      }
      if (round === 2) {
        return {
          ok: false,
          status: 500,
          headers: {
            get() {
              return null;
            },
          },
          async text() {
            return "error";
          },
        };
      }
      return {
        ok: true,
        async json() {
          return { data: { payload: [] } };
        },
        async text() {
          return "";
        },
      };
    };
    const poller = createChatwootPoller(store, {
      env: { CHATWOOT_API_TOKEN: "test-token-not-real" },
      fetchImpl,
      log: quietLog,
      sleep: async (ms) => {
        sleeps.push(ms);
      },
    });
    const r1 = await poller.tick();
    assert.equal(r1.status, 503);
    assert.equal(r1.retried, true);
    assert.equal(r1.backoffMs, 1000);
    const r2 = await poller.tick();
    assert.equal(r2.status, 500);
    assert.equal(r2.retried, true);
    assert.ok(r2.backoffMs >= 2000);
    assert.ok(sleeps.length >= 2);
    const ok = await poller.tick();
    assert.equal(ok.ok, true);
  });

  it("tick sees Cloud payload even when empty data.data would hide it; ingest yields wa+email live ids", async () => {
    const store = createBoardStore();
    const wa = {
      id: 1,
      inbox_id: 156950,
      status: "open",
      meta: { sender: { name: "Oren" }, channel: "Channel::Whatsapp" },
      messages: [
        {
          id: 901,
          content: "Hi, do you have a beginner surf lesson tomorrow morning for 2 people?",
          message_type: 0,
          created_at: 1730001001,
        },
      ],
    };
    const email = {
      id: 2,
      inbox_id: 156949,
      status: "open",
      additional_attributes: { mail_subject: "Board inquiry test 101" },
      meta: { sender: { name: "Guest" }, channel: "Channel::Email" },
      messages: [
        {
          id: 902,
          content: "Email body about board rental",
          message_type: 0,
          created_at: 1730001002,
        },
      ],
    };
    const fetchImpl = async () => ({
      ok: true,
      async json() {
        // Footgun shape: empty data.data must not suppress sibling payload.
        return {
          data: [],
          meta: { all_count: 2, unassigned_count: 2 },
          payload: [wa, email],
        };
      },
      async text() {
        return "";
      },
    });
    const poller = createChatwootPoller(store, {
      env: { CHATWOOT_API_TOKEN: "test-token-not-real" },
      fetchImpl,
      log: quietLog,
    });
    const result = await poller.tick();
    assert.equal(result.ok, true);
    assert.equal(result.total, 2);
    assert.equal(result.upserted, 2);
    const cards = store.snapshot().cards;
    const byId = Object.fromEntries(cards.map((c) => [c.id, c]));
    assert.equal(byId["cw-156950-1"].channel, "whatsapp");
    assert.equal(byId["cw-156950-1"].origin, "live");
    assert.equal(byId["cw-156949-2"].channel, "email");
    assert.equal(byId["cw-156949-2"].origin, "live");
    assert.ok(!/^Channel::/i.test(byId["cw-156949-2"].title));
    assert.ok(!/^Channel::/i.test(byId["cw-156950-1"].title));
  });

  it("stop awaits an in-flight tick before resolving", async () => {
    const store = createBoardStore();
    let release;
    const gate = new Promise((resolve) => {
      release = resolve;
    });
    let finished = false;
    const fetchImpl = async () => {
      await gate;
      finished = true;
      return {
        ok: true,
        async json() {
          return { data: { payload: [] } };
        },
        async text() {
          return "";
        },
      };
    };
    const poller = createChatwootPoller(store, {
      env: { CHATWOOT_API_TOKEN: "test-token-not-real" },
      fetchImpl,
      log: quietLog,
    });
    const tickPromise = poller.tick();
    const stopPromise = poller.stop().then(() => {
      assert.equal(finished, true);
    });
    // Let stop attach to in-flight before releasing the gate.
    await Promise.resolve();
    release();
    await Promise.all([tickPromise, stopPromise]);
  });
});
