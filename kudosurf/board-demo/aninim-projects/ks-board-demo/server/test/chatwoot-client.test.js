"use strict";

const assert = require("node:assert/strict");
const { describe, it } = require("node:test");

const {
  createChatwootClient,
  assertPinnedChatwoot,
  CHATWOOT_REQUEST_TIMEOUT_MS,
} = require("../lib/chatwoot-client");
const { CHATWOOT_ACCOUNT_ID, CHATWOOT_BASE_URL } = require("../lib/chatwoot-config");

describe("chatwoot client pin + pagination", () => {
  it("accepts the hard-pinned account and base", () => {
    const pinned = assertPinnedChatwoot(CHATWOOT_BASE_URL, CHATWOOT_ACCOUNT_ID);
    assert.equal(pinned.baseUrl, CHATWOOT_BASE_URL);
    assert.equal(pinned.accountId, CHATWOOT_ACCOUNT_ID);
    // Trailing slash normalizes to the pin
    assert.equal(assertPinnedChatwoot(CHATWOOT_BASE_URL + "/", CHATWOOT_ACCOUNT_ID).baseUrl, CHATWOOT_BASE_URL);
  });

  it("refuses non-pinned account or base", () => {
    assert.throws(
      () => assertPinnedChatwoot("https://evil.example", CHATWOOT_ACCOUNT_ID),
      (err) => err && err.code === "CHATWOOT_BASE_REFUSED"
    );
    assert.throws(
      () => assertPinnedChatwoot(CHATWOOT_BASE_URL, "1"),
      (err) => err && err.code === "CHATWOOT_ACCOUNT_REFUSED"
    );
    assert.throws(
      () =>
        createChatwootClient({
          env: {
            CHATWOOT_API_TOKEN: "test-token-not-real",
            CHATWOOT_ACCOUNT_ID: "999",
          },
          fetchImpl: async () => ({ ok: true, async json() { return {}; } }),
        }),
      (err) => err && err.code === "CHATWOOT_ACCOUNT_REFUSED"
    );
  });

  it("pages through conversations across total_pages", async () => {
    const seen = [];
    const fetchImpl = async (url) => {
      const u = new URL(url);
      const page = Number(u.searchParams.get("page") || "1");
      seen.push(page);
      return {
        ok: true,
        async json() {
          if (page === 1) {
            return {
              data: {
                payload: [{ id: 1, inbox_id: 156878, meta: { sender: { name: "A" } }, messages: [] }],
                meta: { total_pages: 2 },
              },
            };
          }
          return {
            data: {
              payload: [{ id: 2, inbox_id: 156878, meta: { sender: { name: "B" } }, messages: [] }],
              meta: { total_pages: 2 },
            },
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
    const data = await client.listConversations({ status: "open" });
    assert.deepEqual(seen, [1, 2]);
    assert.equal(data.payload.length, 2);
    assert.equal(data.payload[0].id, 1);
    assert.equal(data.payload[1].id, 2);
  });

  it("pages via all_count when total_pages is missing or wrong", async () => {
    const seen = [];
    const fetchImpl = async (url) => {
      const u = new URL(url);
      const page = Number(u.searchParams.get("page") || "1");
      seen.push(page);
      const mk = (id, meta) => ({
        ok: true,
        async json() {
          return {
            data: {
              payload: [
                {
                  id,
                  inbox_id: 156878,
                  meta: { sender: { name: "P" + id } },
                  messages: [],
                },
              ],
              meta,
            },
          };
        },
        async text() {
          return "";
        },
      });
      if (page === 1) {
        // total_pages wrongly claims a single page; all_count says 2 remain.
        return mk(1, { total_pages: 1, all_count: 2, per_page: 1 });
      }
      return mk(2, { total_pages: 1, all_count: 2, per_page: 1 });
    };

    const client = createChatwootClient({
      env: { CHATWOOT_API_TOKEN: "test-token-not-real" },
      fetchImpl,
    });
    const data = await client.listConversations({ status: "open" });
    assert.deepEqual(seen, [1, 2]);
    assert.equal(data.payload.length, 2);
    assert.equal(data.payload[1].id, 2);
  });

  it("stops on a short page even when meta looks incomplete", async () => {
    const seen = [];
    const fetchImpl = async (url) => {
      const u = new URL(url);
      const page = Number(u.searchParams.get("page") || "1");
      seen.push(page);
      return {
        ok: true,
        async json() {
          // No total_pages; all_count absent/misleading; only 3 items vs default page size 25.
          return {
            data: {
              payload: [
                { id: 1, inbox_id: 156878, meta: { sender: { name: "A" } }, messages: [] },
                { id: 2, inbox_id: 156878, meta: { sender: { name: "B" } }, messages: [] },
                { id: 3, inbox_id: 156878, meta: { sender: { name: "C" } }, messages: [] },
              ],
              meta: {},
            },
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
    const data = await client.listConversations({ status: "open" });
    assert.deepEqual(seen, [1]);
    assert.equal(data.payload.length, 3);
  });

  it("documents the request timeout constant", () => {
    assert.ok(CHATWOOT_REQUEST_TIMEOUT_MS >= 15000);
    assert.ok(CHATWOOT_REQUEST_TIMEOUT_MS <= 20000);
  });

  it("createOutgoingMessage POSTs stored text unchanged (no trim at send)", async () => {
    let body;
    const fetchImpl = async (_url, init) => {
      body = JSON.parse(init.body);
      return {
        ok: true,
        async json() {
          return { id: 9 };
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
    await client.createOutgoingMessage("2", "  hello padded  ");
    assert.equal(body.content, "  hello padded  ");
    assert.equal(body.message_type, "outgoing");
  });

  it("getMessage finds target in list payload (including failed + external_error)", async () => {
    const seen = [];
    const fetchImpl = async (url) => {
      const u = new URL(url);
      seen.push(u.pathname + u.search);
      assert.match(u.pathname, /\/conversations\/1\/messages$/);
      assert.doesNotMatch(u.pathname, /\/messages\/\d+/);
      return {
        ok: true,
        async json() {
          return {
            payload: [
              { id: 111, status: "sent", content: "earlier" },
              {
                id: 999267814,
                status: "failed",
                content: "reply body",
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
    const msg = await client.getMessage("1", "999267814");
    assert.equal(msg.id, 999267814);
    assert.equal(msg.status, "failed");
    assert.equal(msg.content_attributes.external_error, "Authentication Error");
    assert.equal(seen.length, 1);
    assert.doesNotMatch(seen[0], /[?&]id=/);
  });

  it("getMessage pages with before cursor and throws when id is missing", async () => {
    const seen = [];
    const fetchImpl = async (url) => {
      const u = new URL(url);
      seen.push({ path: u.pathname, before: u.searchParams.get("before") });
      assert.match(u.pathname, /\/conversations\/1\/messages$/);
      assert.doesNotMatch(u.pathname, /\/messages\/\d+/);
      const before = u.searchParams.get("before");
      return {
        ok: true,
        async json() {
          if (before == null) {
            return {
              data: {
                payload: [
                  { id: 30, status: "sent" },
                  { id: 20, status: "sent" },
                ],
              },
            };
          }
          if (before === "20") {
            return {
              payload: [{ id: 10, status: "delivered" }],
            };
          }
          return { payload: [] };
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
    const found = await client.getMessage(1, 10);
    assert.equal(found.id, 10);
    assert.equal(found.status, "delivered");
    assert.deepEqual(
      seen.map((s) => s.before),
      [null, "20"]
    );

    await assert.rejects(
      () => client.getMessage(1, 404404),
      (err) =>
        err &&
        err.code === "CHATWOOT_MESSAGE_NOT_FOUND" &&
        err.status === 404
    );
  });

  it("getMessage finds a target past page 10", async () => {
    const fetchImpl = async (url) => {
      const u = new URL(url);
      const before = u.searchParams.get("before");
      // Page 1: ids 110..101; then before=101 → 100..91; … until page 11 holds id 1.
      let start;
      if (before == null) start = 110;
      else start = Number(before) - 1;
      const payload = [];
      for (let i = 0; i < 10; i += 1) {
        const id = start - i;
        if (id < 1) break;
        payload.push({ id, status: id === 1 ? "delivered" : "sent" });
      }
      return {
        ok: true,
        async json() {
          return { payload };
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
    const found = await client.getMessage(1, 1);
    assert.equal(found.id, 1);
    assert.equal(found.status, "delivered");
  });

  it("getMessage throws CHATWOOT_MESSAGE_PAGE_CAP when hard cap is hit with more pages", async () => {
    const fetchImpl = async (url) => {
      const u = new URL(url);
      const before = u.searchParams.get("before");
      const start = before == null ? 1000 : Number(before) - 1;
      const payload = [];
      for (let i = 0; i < 10; i += 1) {
        payload.push({ id: start - i, status: "sent" });
      }
      return {
        ok: true,
        async json() {
          return { payload };
        },
        async text() {
          return "";
        },
      };
    };
    const client = createChatwootClient({
      env: { CHATWOOT_API_TOKEN: "test-token-not-real" },
      fetchImpl,
      maxMessagePages: 3,
    });
    await assert.rejects(
      () => client.getMessage(1, 1),
      (err) => err && err.code === "CHATWOOT_MESSAGE_PAGE_CAP"
    );
  });

  it("extracts Cloud meta+payload shape and does not let empty/non-array data.data hide payload", async () => {
    const wa = {
      id: 1,
      inbox_id: 156950,
      status: "open",
      meta: { sender: { name: "Oren" }, channel: "Channel::Whatsapp" },
      messages: [
        {
          id: 101,
          content: "Hi, do you have a beginner surf lesson tomorrow morning for 2 people?",
          message_type: 0,
          created_at: 1730000001,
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
          id: 102,
          content: "Email body about board rental",
          message_type: 0,
          created_at: 1730000002,
        },
      ],
    };

    const shapes = [
      // Real Chatwoot Cloud: nested data.meta + data.payload
      {
        data: {
          meta: { all_count: 2, assigned_count: 0, mine_count: 0, unassigned_count: 2 },
          payload: [wa, email],
        },
      },
      // Footgun: empty array data.data must not win over sibling payload
      {
        data: [],
        meta: { all_count: 2 },
        payload: [wa, email],
      },
      // Footgun: non-array data.data without its own payload must not hide top-level payload
      {
        data: { meta: { all_count: 2 } },
        payload: [wa, email],
      },
    ];

    for (const body of shapes) {
      const fetchImpl = async () => ({
        ok: true,
        async json() {
          return body;
        },
        async text() {
          return "";
        },
      });
      const client = createChatwootClient({
        env: { CHATWOOT_API_TOKEN: "test-token-not-real" },
        fetchImpl,
      });
      const data = await client.listConversations({ status: "open" });
      assert.equal(data.payload.length, 2, "expected total=2 for shape " + JSON.stringify(Object.keys(body)));
      assert.equal(data.payload[0].id, 1);
      assert.equal(data.payload[1].id, 2);
      assert.equal(data.payload[0].inbox_id, 156950);
      assert.equal(data.payload[1].inbox_id, 156949);
    }
  });
});
