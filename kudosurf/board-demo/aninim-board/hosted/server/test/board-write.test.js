/* Board phase 2: write API, outbox, reminders, backup — over real HTTP through
 * the gate, against the in-memory Firestore fake. */

"use strict";

const assert = require("node:assert/strict");
const http = require("node:http");
const { after, beforeEach, describe, it } = require("node:test");

const { createGate, mintToken } = require("../gate");
const { createBoardApi } = require("../board/api");
const store = require("../board/store");
const R = require("../board/rules");
const S = require("../board/schema");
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

describe("auth and CSRF", () => {
  it("needs the cookie or the bot token, and JSON + X-Board on writes", async () => {
    assert.equal((await call("POST", "/api/move", { card_id: "c1", column: "later" })).status, 401);
    assert.equal((await call("POST", "/api/move", { card_id: "c1", column: "later" }, { authorization: "Bearer wrong-token-wrong-token-wrong-token-xx" })).status, 401);
    assert.equal((await call("POST", "/api/move", { card_id: "c1", column: "later" }, Object.assign(web(), { "x-board": "0" }))).status, 403);
    assert.equal((await call("POST", "/api/move", { card_id: "c1", column: "later" }, Object.assign(web(), { "content-type": "text/plain" }))).status, 415);
    assert.equal((await call("POST", "/api/move", { card_id: "c1", column: "later" }, web())).status, 200);
    assert.equal((await call("POST", "/api/move", { card_id: "c1", column: "needs_you" }, bot())).status, 200);
  });
  it("keeps bot-only endpoints away from the browser session", async () => {
    assert.equal((await call("POST", "/api/cards", { column: "later", title: "x" }, web())).status, 403);
    assert.equal((await call("PATCH", "/api/cards/c1", { title: "x" }, web())).status, 403);
    assert.equal((await call("GET", "/api/export", undefined, web())).status, 403);
    assert.equal((await call("GET", "/api/cards/c1", undefined, web())).status, 200);
  });
  it("never lets the bot token open hub pages", async () => {
    const r = await call("GET", "/", undefined, bot());
    assert.equal(r.status, 401);
  });
});

describe("move", () => {
  it("bumps v, audits, and returns 409 on a stale v", async () => {
    const r = await call("POST", "/api/move", { card_id: "c1", column: "waiting", who: "Ilan", v: 1 }, web());
    assert.deepEqual(r.body, { ok: true, v: 2, column: "waiting" });
    const c = db._data.get("cards/c1");
    assert.equal(c.who, "Ilan");
    assert.equal(c.updated, "2026-10-11T12:00:00+03:00");
    assert.equal(db._data.get("meta/board").updated, "2026-10-11T12:00:00+03:00");
    const a = audits();
    assert.equal(a.length, 1);
    assert.equal(a[0].actor, "web");
    assert.equal(a[0].op, "move");
    assert.deepEqual([a[0].from, a[0].to], ["needs_you", "waiting"]);

    const stale = await call("POST", "/api/move", { card_id: "c1", column: "later", v: 1 }, web());
    assert.equal(stale.status, 409);
    assert.deepEqual(stale.body, { error: "conflict", v: 2 });
    assert.equal(db._data.get("cards/c1").column, "waiting");
    assert.equal(outbox().length, 0, "moves never wake anyone");
  });
  it("validates column and card", async () => {
    assert.equal((await call("POST", "/api/move", { card_id: "c1", column: "nope" }, web())).status, 400);
    assert.equal((await call("POST", "/api/move", { card_id: "general", column: "later" }, web())).status, 400);
    assert.equal((await call("POST", "/api/move", { card_id: "c99", column: "later" }, web())).status, 404);
  });
});

describe("action", () => {
  it("reply appends a pending thread message and queues ONE debounced webhook per card", async () => {
    const r1 = await call("POST", "/api/action", { card_id: "c2", action: "reply", text: "first" }, web());
    assert.equal(r1.status, 200);
    assert.match(r1.body.info, /in ~60s/);
    clockMs += 10e3;
    await call("POST", "/api/action", { card_id: "c2", action: "ask", text: "second" }, web());
    const c = db._data.get("cards/c2");
    assert.deepEqual(c.thread.slice(1).map((m) => [m.from, m.text, m.kind, m.status]), [["oren", "first", "reply", "pending"], ["oren", "second", "ask", "pending"]]);
    assert.equal(c.v, 3);
    const ob = outbox();
    assert.equal(ob.length, 1);
    assert.equal(ob[0].events.length, 2);

    const posted = [];
    const post = async (b) => (posted.push(b), { ok: true, info: "HTTP 200" });
    clockMs = T0 + 30e3;
    assert.deepEqual(await store.flushOutbox(db, { post, clock, log: {} }), [], "not before the 60s window");
    clockMs = T0 + 61e3;
    const out = await store.flushOutbox(db, { post, clock, log: {} });
    assert.equal(out.length, 1);
    assert.deepEqual(posted[0], {
      card_id: "c2", action: "ask", text: "[reply] first\n\n[ask] second",
      events: [{ action: "reply", text: "first", at: "2026-10-11T12:00:00+03:00" }, { action: "ask", text: "second", at: "2026-10-11T12:00:10+03:00" }],
      owner: "Codex", title: "Two", column: "on_it", origin: "cloud-board",
    });
    assert.deepEqual(db._data.get("cards/c2").thread.slice(1).map((m) => m.status), ["sent", "sent"]);
    assert.equal(outbox()[0].status, "sent");
    assert.deepEqual(await store.flushOutbox(db, { post, clock, log: {} }), []);
  });

  it("retries failed posts with backoff, marks messages queued, gives up after 5", async () => {
    await call("POST", "/api/action", { card_id: "c1", action: "remind", text: "tomorrow 9" }, web());
    const post = async () => ({ ok: false, info: "HTTP 500" });
    clockMs = T0 + 61e3;
    await store.flushOutbox(db, { post, clock, log: {} });
    assert.equal(db._data.get("cards/c1").thread[0].status, "queued");
    for (let i = 0; i < 6; i++) {
      clockMs += 20 * 60e3;
      await store.flushOutbox(db, { post, clock, log: {} });
    }
    const ob = outbox()[0];
    assert.equal(ob.status, "failed");
    assert.equal(ob.attempts, 5);
  });

  it("mirrors the wake filter: ping and empty done are local only, done+text wakes", async () => {
    assert.equal((await call("POST", "/api/action", { card_id: "c1", action: "ping" }, web())).body.info, "saved");
    const d = await call("POST", "/api/action", { card_id: "c1", action: "done", text: "" }, web());
    assert.equal(d.body.info, "saved");
    const c1 = db._data.get("cards/c1");
    assert.equal(c1.column, "done");
    assert.equal(c1.done_at, "2026-10-11T12:00:00+03:00");
    assert.equal(outbox().length, 0);
    await call("POST", "/api/action", { card_id: "c2", action: "done", text: "shipped" }, web());
    assert.equal(outbox().length, 1);
    assert.equal(db._data.get("cards/c2").thread.length, 1, "done text is not appended (server.py apply_local)");
    assert.equal((await call("POST", "/api/action", { card_id: "c1", action: "reply", text: "" }, web())).status, 400);
    assert.equal((await call("POST", "/api/action", { card_id: "c1", action: "explode", text: "x" }, web())).status, 400);
  });

  it("asks on the general thread go to meta/board.general", async () => {
    await call("POST", "/api/action", { card_id: "general", action: "ask", text: "where is X?" }, web());
    assert.equal(db._data.get("meta/board").general[0].text, "where is X?");
    assert.equal(outbox()[0].card_id, "general");
    const posted = [];
    clockMs += 61e3;
    await store.flushOutbox(db, { post: async (b) => (posted.push(b), { ok: true, info: "HTTP 200" }), clock, log: {} });
    assert.deepEqual(posted[0], { card_id: "general", action: "ask", text: "where is X?", owner: null, origin: "cloud-board" });
    assert.equal(db._data.get("meta/board").general[0].status, "sent");
  });

  it("cancel closes in done as cancelled, never deletes, and reopen clears it", async () => {
    const r = await call("POST", "/api/action", { card_id: "c1", action: "cancel", text: "", v: 1 }, web());
    assert.equal(r.status, 200);
    const c1 = db._data.get("cards/c1");
    assert.equal(c1.column, "done");
    assert.equal(c1.title, "One");
    assert.equal(c1.cancelled_at, "2026-10-11T12:00:00+03:00");
    assert.equal(c1.done_at, "2026-10-11T12:00:00+03:00");
    assert.equal(c1.cancelled_by, "web");
    assert.equal(outbox().length, 0, "empty cancel is local only");
    const due = await call("GET", "/api/due?hours=999", undefined, web());
    assert.ok(!JSON.stringify(due.body).includes('"c1"'), "cancelled is not actionable");
    const m = await call("POST", "/api/move", { card_id: "c1", column: "needs_you" }, web());
    assert.equal(m.status, 200);
    const back = db._data.get("cards/c1");
    assert.equal(back.column, "needs_you");
    assert.equal(back.cancelled_at, undefined);
    assert.equal(back.cancelled_by, undefined);
  });

  it("bot cancel needs a reason and skips the proof gate", async () => {
    assert.equal((await call("POST", "/api/action", { card_id: "c2", action: "cancel", text: "" }, bot())).status, 400);
    const r = await call("POST", "/api/action", { card_id: "c2", action: "cancel", text: "dup of c1" }, bot());
    assert.equal(r.status, 200);
    const c2 = db._data.get("cards/c2");
    assert.equal(c2.column, "done");
    assert.ok(c2.cancelled_by.startsWith("bot"));
    assert.equal(outbox().length, 1, "cancel with a reason wakes like done");
    assert.equal((await call("POST", "/api/action", { card_id: "general", action: "cancel", text: "x" }, web())).status, 400);
  });

  it("done after cancel clears the cancelled mark", async () => {
    await call("POST", "/api/action", { card_id: "c1", action: "cancel", text: "" }, web());
    await call("POST", "/api/action", { card_id: "c1", action: "done", text: "" }, web());
    assert.equal(db._data.get("cards/c1").cancelled_at, undefined);
  });

  it("checks v when given", async () => {
    const r = await call("POST", "/api/action", { card_id: "c1", action: "done", text: "", v: 7 }, web());
    assert.equal(r.status, 409);
  });
});

describe("bot endpoints", () => {
  it("add allocates next_id in the transaction", async () => {
    const r = await call("POST", "/api/cards", { column: "on_it", title: "New thing", estimate: "5m", link: ["PR=https://x/1"], due: "2026-10-12" }, bot("codex"));
    assert.equal(r.status, 200);
    assert.equal(r.body.id, "c4");
    assert.equal(r.body.owner, "Zaphod");
    assert.equal(r.body.due, "2026-10-12T09:00:00+03:00");
    assert.deepEqual(r.body.links, [{ label: "PR", url: "https://x/1" }]);
    assert.equal(db._data.get("meta/board").next_id, 5);
    assert.equal(audits()[0].actor, "bot:codex");
    const r2 = await call("POST", "/api/cards", { column: "later", title: "Another" }, bot());
    assert.equal(r2.body.id, "c5");
    const board = (await call("GET", "/api/board", undefined, web())).body;
    assert.deepEqual(board.cards.map((c) => c.id), ["c1", "c2", "c3", "c4", "c5"]);
  });

  it("patch: update fields, set-remind clears reminded_at, reply answers Oren, v conflict", async () => {
    await call("POST", "/api/action", { card_id: "c1", action: "ask", text: "status?" }, web());
    db._data.get("cards/c1").reminded_at = "2026-10-10T10:00:00+03:00";
    const r = await call("PATCH", "/api/cards/c1", { context: "ctx", who: "Shay", remind: "2026-10-13T18:00", reply: { text: "on it" }, v: 2 }, bot());
    assert.equal(r.status, 200);
    assert.equal(r.body.v, 3);
    const c = db._data.get("cards/c1");
    assert.equal(c.remind_at, "2026-10-13T18:00:00+03:00");
    assert.equal(c.reminded_at, undefined);
    assert.deepEqual(c.thread.map((m) => [m.from, m.status]), [["oren", "answered"], ["test", undefined]]);
    assert.equal((await call("PATCH", "/api/cards/c1", { title: "x", v: 2 }, bot())).status, 409);
    assert.equal((await call("PATCH", "/api/cards/c1", { bogus: 1 }, bot())).status, 400);
    const done = await call("PATCH", "/api/cards/c1", { column: "done", proof: "https://github.com/aninim/x/actions/runs/123" }, bot());
    assert.equal(done.body.column, "done");
    assert.equal(done.body.remind_at, undefined);
    const g = await call("PATCH", "/api/cards/general", { reply: { text: "answer" } }, bot());
    assert.equal(g.status, 200);
  });

  it("reply author is the caller: no posting as oren or as another bot (QC 26 Oct)", async () => {
    const asOren = await call("PATCH", "/api/cards/c1", { reply: { text: "fake", from: "oren" } }, bot("qc"));
    assert.equal(asOren.status, 403);
    assert.equal((await call("PATCH", "/api/cards/general", { reply: { text: "fake", from: "Oren" } }, bot("qc"))).status, 403);
    await call("PATCH", "/api/cards/c1", { reply: { text: "from qc", from: "zaphod" } }, bot("qc"));
    await call("PATCH", "/api/cards/c1", { reply: { text: "named oren" } }, bot("oren"));
    await call("PATCH", "/api/cards/c1", { reply: { text: "unnamed" } }, bot("board.py"));
    await call("PATCH", "/api/cards/general", { reply: { text: "gen" } }, bot("Inbox"));
    assert.deepEqual(db._data.get("cards/c1").thread.map((m) => m.from), ["qc", "bot", "bot"]);
    assert.equal(db._data.get("meta/board").general.slice(-1)[0].from, "inbox");
    const aud = [...db._data.entries()].filter(([k, v]) => k.startsWith("audit/") && v.op === "patch").map(([, v]) => v.actor);
    assert.ok(aud.includes("bot:qc"));
  });

  it("a bot ask via /api/action is labeled with the bot, stays off Oren's pending list, and the webhook says who", async () => {
    await call("POST", "/api/action", { card_id: "c1", action: "ask", text: "Oren: status?" }, web());
    await call("POST", "/api/action", { card_id: "c1", action: "ask", text: "qc asks" }, bot("qc"));
    const th = db._data.get("cards/c1").thread;
    assert.deepEqual(th.map((m) => [m.from, m.status]), [["oren", "pending"], ["qc", undefined]]);
    const posted = [];
    clockMs += 61e3;
    await store.flushOutbox(db, { post: async (b) => (posted.push(b), { ok: true, info: "HTTP 200" }), clock, log: {} });
    assert.equal(posted[0].from, "qc");
    assert.equal(posted[0].events[1].from, "qc");
    assert.equal(posted[0].events[0].from, undefined);
  });

  it("show, due and export", async () => {
    const s = await call("GET", "/api/cards/c2", undefined, bot());
    assert.equal(s.body.title, "Two");
    assert.equal(s.body.v, 1);
    assert.equal((await call("GET", "/api/cards/c9", undefined, bot())).status, 404);
    const due = await call("GET", "/api/due?hours=1", undefined, bot());
    assert.deepEqual(due.body.items.map((i) => [i.id, i.tag, i.field]), [["c2", "soon", "due"]]);
    const ex = await call("GET", "/api/export", undefined, bot());
    const parsed = JSON.parse(ex.body.board_json);
    assert.equal(parsed.cards.length, 3);
    assert.equal(parsed.cards[0].v, undefined);
  });
});

describe("reminders", () => {
  it("does nothing while meta/flags.reminders_enabled is off", async () => {
    const posted = [];
    const out = await store.runReminders(db, { post: async (b) => (posted.push(b), { ok: true }), clock });
    assert.match(out.skipped, /reminders_enabled/);
    assert.equal(posted.length, 0);
  });
  it("ports reminders.py when enabled: one post per due card, sets reminded_at, no repeat", async () => {
    db._data.set("meta/flags", { reminders_enabled: true });
    const posted = [];
    const post = async (b) => (posted.push(b), { ok: true, info: "HTTP 200" });
    const out = await store.runReminders(db, { post, clock });
    assert.equal(out.sent.length, 1);
    assert.deepEqual(posted[0], {
      card_id: "c2", action: "remind",
      text: "Reminder due: Two (due Sun 11 Oct 12:10 IL, soon). Automatic board reminder: tell Oren in chat; this is not a request to set a new reminder.",
      source: "board-reminder-loop", title: "Two", owner: "Codex", field: "due", when: "2026-10-11T12:10:00+03:00",
      due: "2026-10-11T12:10:00+03:00", remind_at: null, tag: "soon",
    });
    assert.equal(db._data.get("cards/c2").reminded_at, "2026-10-11T12:00:00+03:00");
    clockMs += 30 * 60e3;
    assert.equal((await store.runReminders(db, { post, clock })).sent.length, 0);
  });
  it("queues a failed reminder post to the outbox", async () => {
    db._data.set("meta/flags", { reminders_enabled: true });
    await store.runReminders(db, { post: async () => ({ ok: false, info: "HTTP 502" }), clock });
    const ob = outbox();
    assert.equal(ob.length, 1);
    assert.equal(ob[0].kind, "reminder");
    const posted = [];
    clockMs += 61e3;
    await store.flushOutbox(db, { post: async (b) => (posted.push(b), { ok: true, info: "HTTP 200" }), clock, log: {} });
    assert.equal(posted[0].source, "board-reminder-loop");
  });
});

describe("backup", () => {
  it("writes backups/{IL date} in board.json format and keeps 30", async () => {
    for (let i = 1; i <= 31; i++) db._data.set("backups/2026-08-" + String(i).padStart(2, "0"), { x: 1 });
    const out = await store.backupBoard(db, { clock });
    assert.equal(out.day, "2026-10-11");
    assert.equal(out.cards, 3);
    const keys = [...db._data.keys()].filter((k) => k.startsWith("backups/"));
    assert.equal(keys.length, 30);
    assert.equal(JSON.parse(db._data.get("backups/2026-10-11").board_json).next_id, 4);
  });
});

describe("rules port", () => {
  it("parses dates like board.py", () => {
    assert.equal(R.parseDt("2026-10-04"), "2026-10-04T09:00:00+03:00");
    assert.equal(R.parseDt("2026-12-04 08:00"), "2026-12-04T08:00:00+02:00");
    assert.equal(R.parseDt("none"), null);
    assert.throws(() => R.parseDt("someday"));
  });
  it("merges like server.py", () => {
    assert.deepEqual(R.merge("c1", [{ action: "reply", text: "a", at: "t" }]), { card_id: "c1", action: "reply", text: "a" });
  });
});
