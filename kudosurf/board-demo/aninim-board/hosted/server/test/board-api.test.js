/* Board phase 1: schema round trip, import planning, and GET /api/board behind
 * the gate. No Firebase: Firestore is a small in-memory fake with the same
 * collection().doc().get() / collection().get() surface the API uses. */

"use strict";

const assert = require("node:assert/strict");
const http = require("node:http");
const { after, describe, it } = require("node:test");

const { createGate, mintToken } = require("../gate");
const { createBoardApi } = require("../board/api");
const S = require("../board/schema");
const { plan, verify } = require("../tools/import-board");

const FIXTURE_PASSWORD = "fixture-password-not-the-real-one";

const BOARD = {
  version: 1,
  columns: [{ id: "daily", title: "Daily" }, { id: "needs_you", title: "Needs you" }, { id: "done", title: "Done" }],
  next_id: 4,
  general: [{ ts: "2026-10-02T21:26:13+03:00", from: "zaphod", text: "hi" }],
  updated: "2026-10-11T11:58:34+03:00",
  cards: [
    { id: "c3", column: "needs_you", title: "Third", links: [{ label: "x", url: "https://x" }], created: "2026-10-02T21:24:30+03:00", updated: "2026-10-03T19:36:42+03:00",
      thread: [{ ts: "2026-10-03T19:35:07+03:00", from: "oren", text: "a", kind: "reply", status: "sent" }, { ts: "2026-10-03T19:36:29+03:00", from: "zaphod", text: "b" }], owner: "Zaphod", due: null },
    { id: "c1", column: "done", title: "First", links: [], created: "2026-10-02T21:24:30+03:00", updated: "2026-10-03T19:36:42+03:00", thread: [], done_at: "2026-10-03T19:36:42+03:00" },
    { id: "c2", column: "daily", title: "צל לתיקון", links: [], created: "2026-10-02T21:24:30+03:00", updated: "2026-10-03T19:36:42+03:00", thread: [], who: "Oren" },
  ],
};

function fakeDb(meta, cards) {
  return {
    collection(name) {
      return {
        doc(id) {
          return { get: async () => (name === S.META && id === S.META_DOC && meta ? { exists: true, data: () => meta } : { exists: false, data: () => undefined }) };
        },
        get: async () => ({ docs: name === S.CARDS ? cards.map((c) => ({ id: c.id, data: () => S.omit(c, ["id"]) })) : [] }),
      };
    },
  };
}

function storedFrom(board) {
  const meta = Object.assign(S.boardToMeta(board), { schema: 1, source_sha256: "abc", imported_at: "2026-10-11T12:00:00Z" });
  const cards = board.cards.map((c, i) => Object.assign({ id: c.id }, S.cardToDoc(c, i), { v: 1 }));
  return { meta, cards };
}

describe("schema", () => {
  it("round-trips the board exactly, in order", () => {
    const { meta, cards } = storedFrom(BOARD);
    const back = S.assembleBoard(meta, cards.slice().reverse(), false);
    assert.equal(S.canonical(back), S.canonical(BOARD));
    assert.deepEqual(back.cards.map((c) => c.id), ["c3", "c1", "c2"]);
    assert.equal(back.cards[0].thread[1].text, "b");
  });
  it("validates columns, ids and dates", () => {
    assert.deepEqual(S.validateBoard(BOARD), []);
    const bad = JSON.parse(JSON.stringify(BOARD));
    bad.cards[0].column = "nope";
    bad.cards[1].id = "c3";
    bad.cards[2].due = "tomorrow-ish";
    assert.equal(S.validateBoard(bad).length, 3);
  });
});

describe("import plan", () => {
  it("is idempotent and bumps v only on change", () => {
    const empty = plan(BOARD, { meta: null, cards: new Map() });
    assert.equal(empty.writes.length, 3);
    assert.ok(empty.writes.every((w) => w.doc.v === 1));

    const { meta, cards } = storedFrom(BOARD);
    const current = { meta, cards: new Map(cards.map((c) => [c.id, c])) };
    const again = plan(BOARD, current);
    assert.equal(again.writes.length, 0);
    assert.equal(again.metaChanged, false);
    assert.equal(verify(BOARD, current).ok, true);

    const edited = JSON.parse(JSON.stringify(BOARD));
    edited.cards[0].thread.push({ ts: "2026-10-11T12:00:00+03:00", from: "oren", text: "c" });
    const changed = plan(edited, current);
    assert.deepEqual(changed.writes.map((w) => [w.id, w.doc.v]), [["c3", 2]]);
    assert.equal(verify(edited, current).ok, false);
  });
});

const servers = [];
after(() => servers.forEach((s) => s.close()));

async function start(db) {
  const gate = createGate({ password: FIXTURE_PASSWORD, api: createBoardApi({ getDb: () => db, log: { error() {} } }) });
  const server = http.createServer(gate);
  servers.push(server);
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const port = server.address().port;
  return (path, opts) =>
    new Promise((resolve, reject) => {
      const o = opts || {};
      const req = http.request({ host: "127.0.0.1", port, path, method: o.method || "GET", headers: o.headers || {} }, (res) => {
        let body = "";
        res.on("data", (c) => (body += c));
        res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body }));
      });
      req.on("error", reject);
      req.end();
    });
}

const cookie = () => "__session=" + mintToken(FIXTURE_PASSWORD, Date.now() + 3600e3);

describe("GET /api/board", () => {
  it("is 401 JSON without a session, even for a browser navigation", async () => {
    const { meta, cards } = storedFrom(BOARD);
    const get = await start(fakeDb(meta, cards));
    for (const headers of [{}, { accept: "text/html", "sec-fetch-mode": "navigate" }, { cookie: "__session=v1.9999999999.abc.forged" }]) {
      const r = await get("/api/board", { headers });
      assert.equal(r.status, 401);
      assert.match(r.headers["content-type"], /json/);
      assert.equal(r.headers.location, undefined);
      assert.ok(!r.body.includes("c3"));
    }
  });

  it("returns the board.json shape from Firestore with a session", async () => {
    const { meta, cards } = storedFrom(BOARD);
    const get = await start(fakeDb(meta, cards));
    const r = await get("/api/board", { headers: { cookie: cookie() } });
    assert.equal(r.status, 200);
    assert.match(r.headers["cache-control"], /private, no-store/);
    const body = JSON.parse(r.body);
    assert.deepEqual(body.cards.map((c) => [c.id, c.v]), [["c3", 1], ["c1", 1], ["c2", 1]]);
    assert.equal(body.source.store, "firestore");
    assert.equal(body.source.mode, "parallel");
    assert.equal(body.source.reminders, "box");
    const { source, ...rest } = body;
    rest.cards = rest.cards.map((c) => S.omit(c, ["v"]));
    assert.equal(S.canonical(rest), S.canonical(BOARD));
  });

  it("refuses writes and unknown routes, and fails closed when Firestore is down", async () => {
    const { meta, cards } = storedFrom(BOARD);
    const get = await start(fakeDb(meta, cards));
    const jsonHeaders = { cookie: cookie(), "content-type": "application/json", "x-board": "1" };
    assert.equal((await get("/api/board", { method: "POST", headers: jsonHeaders })).status, 405);
    assert.equal((await get("/api/nope", { headers: { cookie: cookie() } })).status, 404);
    assert.equal((await get("/api/move", { method: "POST" })).status, 401);

    const broken = { collection() { throw new Error("down"); } };
    const get2 = await start(broken);
    const r = await get2("/api/board", { headers: { cookie: cookie() } });
    assert.equal(r.status, 503);
    assert.equal(JSON.parse(r.body).error, "board_unavailable");

    const get3 = await start(fakeDb(null, []));
    assert.equal(JSON.parse((await get3("/api/board", { headers: { cookie: cookie() } })).body).error, "board_not_imported");
  });

  it("leaves the hub pages exactly as before", async () => {
    const get = await start(fakeDb(null, []));
    const r = await get("/", { headers: { accept: "text/html" } });
    assert.equal(r.status, 302);
    assert.match(r.headers.location, /^\/login/);
    const ok = await get("/", { headers: { cookie: cookie() } });
    assert.equal(ok.status, 200);
    assert.match(ok.body, /hub-tabs/);
  });
});
