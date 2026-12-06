/* Change 2 (proof before done) and change 3 (per-bot trust levels), over real
 * HTTP through the gate, against the in-memory Firestore fake. */

"use strict";

const assert = require("node:assert/strict");
const http = require("node:http");
const { after, beforeEach, describe, it } = require("node:test");

const { createGate, mintToken } = require("../gate");
const { createBoardApi } = require("../board/api");
const store = require("../board/store");
const R = require("../board/rules");
const S = require("../board/schema");
const T = require("../board/trust");
const { createFakeFirestore } = require("./fake-firestore");

const PASSWORD = "fixture-password-not-the-real-one";
const BOT = "fixture-bot-token-0123456789abcdef0123456789";
const T0 = Date.parse("2026-10-11T12:00:00+03:00");
let clockMs = T0;
const clock = () => clockMs;

function seed(db) {
  const board = {
    version: 1,
    columns: R.COLS.map(([id, title]) => ({ id, title })),
    next_id: 4,
    general: [],
    updated: "2026-10-11T11:00:00+03:00",
    cards: [
      { id: "c1", column: "needs_you", title: "One", owner: "Zaphod", links: [], created: "2026-10-01T10:00:00+03:00", updated: "2026-10-01T10:00:00+03:00", thread: [] },
      { id: "c2", column: "on_it", title: "Two", owner: "Codex", links: [], created: "2026-10-01T10:00:00+03:00", updated: "2026-10-01T10:00:00+03:00",
        thread: [{ ts: "2026-10-01T10:00:00+03:00", from: "zaphod", text: "hi" }], due: "2026-10-11T12:10:00+03:00" },
      { id: "c3", column: "done", title: "Three", links: [], created: "2026-10-01T10:00:00+03:00", updated: "2026-10-01T10:00:00+03:00", thread: [], due: "2026-10-01T10:00:00+03:00" },
    ],
  };
  db._data.set("meta/board", Object.assign(S.boardToMeta(board), { schema: 1 }));
  board.cards.forEach((c, i) => db._data.set("cards/" + c.id, Object.assign({}, c, { order: i, v: 1 })));
}

const servers = [];
after(() => servers.forEach((s) => s.close()));

let db, call;
beforeEach(async () => {
  clockMs = T0;
  db = createFakeFirestore();
  seed(db);
  const gate = createGate({ password: PASSWORD, botToken: BOT, api: createBoardApi({ getDb: () => db, clock, log: { error() {} } }) });
  const server = http.createServer(gate);
  servers.push(server);
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const port = server.address().port;
  call = (method, path, body, headers) =>
    new Promise((resolve, reject) => {
      const data = body === undefined ? null : JSON.stringify(body);
      const req = http.request({ host: "127.0.0.1", port, method, path, headers: Object.assign(data ? { "content-type": "application/json", "x-board": "1" } : {}, headers || {}) }, (res) => {
        let t = "";
        res.on("data", (c) => (t += c));
        res.on("end", () => resolve({ status: res.statusCode, body: t ? JSON.parse(t) : null }));
      });
      req.on("error", reject);
      if (data) req.write(data);
      req.end();
    });
});

const web = () => ({ cookie: "__session=" + mintToken(PASSWORD, Date.now() + 3600e3) });
const bot = (actor) => ({ authorization: "Bearer " + BOT, "x-board-actor": actor || "test" });
const audits = () => [...db._data.entries()].filter(([k]) => k.startsWith("audit/")).map(([, v]) => v);
const outbox = () => [...db._data.entries()].filter(([k]) => k.startsWith("outbox/")).map(([k, v]) => Object.assign({ id: k.slice(7) }, v));


const PROOF = "https://[host redacted]-dashboard.web.app/";
const trust = async () => (await call("GET", "/api/trust", undefined, bot())).body;
const card = (id) => db._data.get("cards/" + id);
const addCard = async (title) => (await call("POST", "/api/cards", { column: "on_it", title, owner: "Zaphod" }, bot("zaphod"))).body.id;

describe("proof kinds", () => {
  it("accepts URLs, Drive, CI runs and screenshot paths; rejects prose", () => {
    assert.equal(T.proofKind("https://example.com/page"), "url");
    assert.equal(T.proofKind("https://drive.google.com/file/d/abc/view"), "drive");
    assert.equal(T.proofKind("https://github.com/aninim/ilanel-poc/actions/runs/123456"), "ci");
    assert.equal(T.proofKind("/workspace/flow-panel-shots/ops.png"), "screenshot");
    assert.equal(T.proofKind("C:\\Users\\anini\\shot.jpg"), "screenshot");
    for (const bad of [undefined, "", "done, trust me", "it works", "ftp://x/y", "/workspace/notes.txt", "https://"]) {
      assert.equal(T.proofKind(bad), null, String(bad));
    }
  });
});

describe("change 2: proof before done", () => {
  it("bot done without proof goes to review, on every write path", async () => {
    const a = await call("PATCH", "/api/cards/c1", { column: "done" }, bot("zaphod"));
    assert.equal(a.status, 200);
    assert.equal(a.body.column, "review");
    assert.deepEqual(a.body.gated, { to: "review", reason: "no proof" });
    assert.equal(card("c1").done_at, undefined);
    assert.equal(card("c1").done_by, "zaphod");

    const b = await call("POST", "/api/move", { card_id: "c2", column: "done" }, bot("inbox"));
    assert.equal(b.body.column, "review");
    const c = await call("POST", "/api/action", { card_id: "c2", action: "done", text: "" }, bot("inbox"));
    assert.equal(c.body.gated.to, "review");
    assert.equal(card("c2").column, "review");

    const d = await call("POST", "/api/move", { card_id: "c2", column: "done", proof: "trust me" }, bot("inbox"));
    assert.equal(d.body.column, "review");
    assert.equal(d.body.gated.reason, "proof not a URL or file path");
  });

  it("bot done with proof lands in done and stores the proof", async () => {
    const r = await call("POST", "/api/move", { card_id: "c1", column: "done", proof: "/workspace/flow-panel-shots/ops.png" }, bot("zaphod"));
    assert.equal(r.body.column, "done");
    assert.equal(r.body.gated, undefined);
    const c = card("c1");
    assert.equal(c.column, "done");
    assert.ok(c.done_at);
    assert.deepEqual(c.proof, { value: "/workspace/flow-panel-shots/ops.png", kind: "screenshot", by: "zaphod", at: c.done_at });
  });

  it("a review card can be finished later by adding proof", async () => {
    await call("PATCH", "/api/cards/c1", { column: "done" }, bot("zaphod"));
    const r = await call("PATCH", "/api/cards/c1", { column: "done", proof: PROOF }, bot("zaphod"));
    assert.equal(r.body.column, "done");
    assert.equal(card("c1").review_reason, undefined);
  });

  it("Oren's own moves are exempt", async () => {
    const a = await call("POST", "/api/action", { card_id: "c1", action: "done", text: "" }, web());
    assert.equal(card("c1").column, "done");
    assert.equal(a.body.gated, undefined);
    await call("POST", "/api/move", { card_id: "c2", column: "done" }, web());
    assert.equal(card("c2").column, "done");
    assert.equal(card("c2").proof, undefined);
  });

  it("Oren can approve a review card without proof, and it earns no streak", async () => {
    await call("POST", "/api/move", { card_id: "c1", column: "done" }, bot("zaphod"));
    await call("POST", "/api/move", { card_id: "c1", column: "done" }, web());
    assert.equal(card("c1").column, "done");
    assert.equal((await trust()).lanes.zaphod.streak, 0);
  });

  it("the review column shows up in the board once used, never deletes anything", async () => {
    await call("POST", "/api/move", { card_id: "c1", column: "done" }, bot("zaphod"));
    const b = (await call("GET", "/api/board", undefined, web())).body;
    assert.ok(b.columns.some((c) => c.id === "review"));
    assert.equal(b.cards.length, 3);
    assert.equal(R.column("review"), "review");
  });
});

describe("change 3: trust levels", () => {
  it("every bot starts at L1 with a zero streak, send/delete capped at draft", async () => {
    const t = await trust();
    assert.equal(t.start_level, 1);
    assert.equal(t.auto_promote, false);
    assert.deepEqual(t.caps, { send: "draft_for_oren", delete: "draft_for_oren" });
    for (const id of T.DEFAULT_LANES) {
      assert.equal(t.lanes[id].level, 1, id);
      assert.equal(t.lanes[id].streak, 0, id);
    }
    assert.deepEqual(t.levels.map((l) => l.name), ["L0", "L1", "L2"]);
  });

  it("clean runs build a streak; 10 suggest a promotion but never promote", async () => {
    for (let i = 0; i < 11; i++) {
      const id = await addCard("task " + i);
      const r = await call("PATCH", "/api/cards/" + id, { column: "done", proof: PROOF + "?run=" + i }, bot("zaphod"));
      assert.equal(r.body.trust.streak, i + 1);
    }
    const z = (await trust()).lanes.zaphod;
    assert.equal(z.streak, 11);
    assert.equal(z.clean_total, 11);
    assert.equal(z.promotion_suggested, true);
    assert.equal(z.level, 1, "never auto-promoted");
  });

  it("no-proof done does not count as a clean run", async () => {
    await call("PATCH", "/api/cards/c1", { column: "done" }, bot("zaphod"));
    assert.equal((await trust()).lanes.zaphod.streak, 0);
  });

  it("only Oren sets a level; bots get 403", async () => {
    assert.equal((await call("POST", "/api/trust", { lane: "zaphod", level: 2 }, bot("zaphod"))).status, 403);
    assert.equal((await call("POST", "/api/trust", { lane: "zaphod", level: 3 }, web())).status, 400);
    const r = await call("POST", "/api/trust", { lane: "zaphod", level: 2 }, web());
    assert.equal(r.status, 200);
    const z = (await trust()).lanes.zaphod;
    assert.equal(z.level, 2);
    assert.equal(z.streak, 0);
    assert.equal(z.promotion_suggested, false);
  });

  it("a miss (Oren reopens a bot-done card) drops one level and resets the streak", async () => {
    await call("POST", "/api/trust", { lane: "zaphod", level: 2 }, web());
    await call("PATCH", "/api/cards/c1", { column: "done", proof: PROOF }, bot("zaphod"));
    await call("PATCH", "/api/cards/c2", { column: "done", proof: PROOF }, bot("zaphod"));
    assert.equal((await trust()).lanes.zaphod.streak, 2);
    const r = await call("POST", "/api/move", { card_id: "c1", column: "needs_you" }, web());
    assert.equal(r.body.trust.type, "miss");
    let z = (await trust()).lanes.zaphod;
    assert.equal(z.level, 1);
    assert.equal(z.streak, 0);
    assert.equal(z.misses, 1);
    assert.equal(z.last_miss.card_id, "c1");
    // reopening a review (unproven) card is a miss too, and the floor is L0
    await call("PATCH", "/api/cards/c1", { column: "done" }, bot("zaphod"));
    await call("POST", "/api/move", { card_id: "c1", column: "on_it" }, web());
    await call("PATCH", "/api/cards/c1", { column: "done", proof: PROOF }, bot("zaphod"));
    await call("POST", "/api/move", { card_id: "c1", column: "on_it" }, web());
    z = (await trust()).lanes.zaphod;
    assert.equal(z.level, 0);
    assert.equal(z.misses, 3);
  });

  it("a correction from Oren on a bot-done card is a miss and wakes Zaphod", async () => {
    await call("PATCH", "/api/cards/c1", { column: "done", proof: PROOF }, bot("inbox"));
    const r = await call("POST", "/api/action", { card_id: "c1", action: "correct", text: "wrong date" }, web());
    assert.equal(r.status, 200);
    assert.equal(r.body.trust.type, "miss");
    assert.ok(r.body.outbox);
    assert.equal((await trust()).lanes.inbox.level, 0);
    assert.equal(card("c1").thread.at(-1).kind, "correct");
    assert.equal((await call("POST", "/api/action", { card_id: "c1", action: "correct", text: "x" }, bot("inbox"))).status, 403);
  });

  it("bot moves never count as a miss, and lanes are per bot", async () => {
    await call("PATCH", "/api/cards/c1", { column: "done", proof: PROOF }, bot("zaphod"));
    await call("PATCH", "/api/cards/c1", { column: "on_it" }, bot("zaphod"));
    await call("PATCH", "/api/cards/c2", { column: "done", proof: PROOF }, bot("ilanel-web"));
    const t = await trust();
    assert.equal(t.lanes.zaphod.level, 1);
    assert.equal(t.lanes.zaphod.misses, 0);
    assert.equal(t.lanes["ilanel-web"].streak, 1);
  });

  it("falls back to the card owner when the actor is generic", () => {
    assert.equal(T.laneOf("bot:board.py", { owner: "ILANEL Web" }), "ilanel-web");
    assert.equal(T.laneOf("bot:Inbox", { owner: "Zaphod" }), "inbox");
  });

  it("every trust change is audited", async () => {
    await call("PATCH", "/api/cards/c1", { column: "done", proof: PROOF }, bot("zaphod"));
    assert.ok(audits().some((a) => a.op === "trust:clean" && a.lane === "zaphod"));
  });
});
