/* Firestore reads and writes for the board. Every write is one transaction
 * that (1) re-reads the card, (2) refuses with 409 if the caller sent a `v`
 * that is no longer current, (3) writes the card with v+1, (4) bumps
 * meta/board.updated, and (5) appends an audit doc. Debounced webhook events
 * go to outbox/{auto} inside the same transaction, so a card change and its
 * wake-up can never be split.
 *
 * `db` is an Admin SDK Firestore (or the in-memory fake in the tests). */

"use strict";

const crypto = require("node:crypto");
const S = require("./schema");
const R = require("./rules");
const T = require("./trust");

const OUTBOX = "outbox";
const FLAGS_DOC = "flags";
const BACKUPS = "backups";
const MAX_ATTEMPTS = 5;
const LEASE_MS = 2 * 60 * 1000;
const BACKUP_KEEP = 30;
const NEW_CARD_ORDER_BASE = 1e6;

class HttpError extends Error {
  constructor(status, code, extra) {
    super(code);
    this.status = status;
    this.code = code;
    this.extra = extra || {};
  }
}

const refs = (db) => ({
  card: (id) => db.collection(S.CARDS).doc(id),
  meta: () => db.collection(S.META).doc(S.META_DOC),
  flags: () => db.collection(S.META).doc(FLAGS_DOC),
  trust: () => db.collection(S.META).doc(T.TRUST_DOC),
  audit: () => db.collection(S.AUDIT).doc(),
  outbox: (id) => (id ? db.collection(OUTBOX).doc(id) : db.collection(OUTBOX).doc()),
});

function clean(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj)) if (v !== undefined) out[k] = v;
  return out;
}

function checkVersion(data, v) {
  if (v === undefined || v === null) return;
  if (typeof v !== "number" || !Number.isInteger(v)) throw new HttpError(400, "bad_v");
  if (data.v !== v) throw new HttpError(409, "conflict", { v: data.v === undefined ? null : data.v });
}

function changedFields(before, after) {
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  return [...keys].filter((k) => k !== "v" && S.canonical(before[k]) !== S.canonical(after[k])).sort();
}

function audit(tx, r, entry, stamp) {
  tx.set(r.audit(), clean(Object.assign({ at: stamp }, entry)));
}

/* Inside a transaction: write the new card body with v+1, bump meta.updated, audit. */
function commitCard(tx, r, id, before, after, stamp, entry) {
  const next = Object.assign({}, after, { v: (typeof before.v === "number" ? before.v : 0) + 1 });
  tx.set(r.card(id), next);
  tx.set(r.meta(), { updated: stamp }, { merge: true });
  audit(tx, r, Object.assign({ card_id: id, fields: changedFields(before, next), v: next.v }, entry), stamp);
  return next;
}

/* Cancelled = closed in Done without being done (Oren 26 Oct 2026, c155). A card is
 * cancelled while it sits in done with cancelled_at set; leaving done (reopen) or a real
 * done clears the mark. Never deletes the card. */
function clearCancel(c) {
  delete c.cancelled_at;
  delete c.cancelled_by;
}

/* Inside a transaction, after all reads: record a trust event (if any). */
function commitTrust(tx, r, trustSnap, ev, stamp, actor) {
  if (!ev) return null;
  const next = T.applyEvent(trustSnap.exists ? trustSnap.data() : {}, ev, stamp);
  tx.set(r.trust(), next);
  const l = next.lanes[ev.lane];
  audit(tx, r, { actor, op: "trust:" + ev.type, lane: ev.lane, card_id: ev.card_id, level: l.level, streak: l.streak }, stamp);
  return { lane: ev.lane, type: ev.type, level: l.level, streak: l.streak, promotion_suggested: l.promotion_suggested };
}

/* What the caller sees after a gated move. */
function gateInfo(c, trust) {
  const out = {};
  if (c.column === "review" && c.review_reason) out.gated = { to: "review", reason: c.review_reason };
  if (trust) out.trust = trust;
  return out;
}

async function pendingOutboxFor(tx, db, cardId) {
  const snap = await tx.get(db.collection(OUTBOX).where("card_id", "==", cardId).where("status", "==", "pending").limit(1));
  return snap.docs[0] || null;
}

function enqueueEvent(tx, r, existing, cardId, event, nowMs, stamp) {
  if (existing) {
    const data = existing.data();
    tx.update(existing.ref, { events: (data.events || []).concat([event]), updated_at: stamp });
    return existing.ref.id;
  }
  const ref = r.outbox();
  tx.set(ref, {
    card_id: cardId, kind: "action", origin: "cloud-board", events: [event], status: "pending",
    first_at: stamp, ready_ms: nowMs + R.DEBOUNCE_MS, attempts: 0, created_ms: nowMs, updated_at: stamp,
  });
  return ref.id;
}

/* ------------------------------- reads ------------------------------- */

async function readBoard(db, withVersions) {
  const r = refs(db);
  const [metaSnap, cardsSnap] = await Promise.all([r.meta().get(), db.collection(S.CARDS).get()]);
  if (!metaSnap.exists) return null;
  const metaData = metaSnap.data();
  const docs = cardsSnap.docs.map((d) => Object.assign({ id: d.id }, d.data()));
  const board = S.assembleBoard(metaData, docs, withVersions);
  const have = new Set((board.columns || []).map((c) => (c && c.id) || c));
  // `review` (proof gate) is newer than the imported meta: list it once a card sits there,
  // so backups stay valid for a re-import and untouched boards round-trip byte for byte.
  const used = new Set(board.cards.map((c) => c.column));
  const missing = R.COLS.filter(([id]) => !have.has(id) && used.has(id)).map(([id, title]) => ({ id, title }));
  if (missing.length && Array.isArray(board.columns)) {
    const order = R.COLUMN_IDS;
    board.columns = board.columns.concat(missing).sort((a, b) => order.indexOf((a && a.id) || a) - order.indexOf((b && b.id) || b));
  }
  return { board, meta: metaData };
}

async function readTrust(db) {
  const snap = await refs(db).trust().get();
  return Object.assign(T.policy(), { lanes: T.lanesView(snap.exists ? snap.data() : {}) });
}

/* POST /api/trust {lane, level}: Oren only (the hub session). Bots never promote. */
async function setTrustLevel(db, input, ctx) {
  if (!T.isOren(ctx.actor)) throw new HttpError(403, "only Oren sets trust levels");
  const lane = T.laneId(input.lane);
  const level = input.level;
  if (!lane) throw new HttpError(400, "bad lane");
  if (!Number.isInteger(level) || level < 0 || level > T.MAX_LEVEL) throw new HttpError(400, "bad level");
  const r = refs(db);
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(r.trust());
    const stamp = R.now(ctx.clock);
    const t = commitTrust(tx, r, snap, { type: "set_level", lane, level }, stamp, ctx.actor);
    return Object.assign({ ok: true }, t);
  });
}

async function getCard(db, id) {
  const r = refs(db);
  if (id === "general") {
    const m = await r.meta().get();
    if (!m.exists) throw new HttpError(404, "not_found");
    return { id: "general", title: "Ask box", thread: m.data().general || [] };
  }
  const snap = await r.card(id).get();
  if (!snap.exists) throw new HttpError(404, "not_found");
  return Object.assign(S.docToCard(snap.data()), { id, v: snap.data().v });
}

async function readFlags(db) {
  const snap = await refs(db).flags().get();
  return Object.assign({ reminders_enabled: false, mode: "parallel" }, snap.exists ? snap.data() : {});
}

/* ------------------------------- writes ------------------------------ */

/* POST /api/move  (server.py: local only, never wakes anyone). */
async function moveCard(db, input, ctx) {
  const id = String(input.card_id || "");
  const col = R.column(String(input.column || ""));
  if (!R.CID.test(id) || id === "general") throw new HttpError(400, "bad card_id");
  if (!col) throw new HttpError(400, "bad column");
  const who = String(input.who || "").trim().slice(0, 60);
  const r = refs(db);
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(r.card(id));
    if (!snap.exists) throw new HttpError(404, "no card " + id);
    const trustSnap = await tx.get(r.trust());
    const before = Object.assign({ id }, snap.data());
    checkVersion(before, input.v);
    const stamp = R.now(ctx.clock);
    const c = Object.assign({}, before, { column: col, updated: stamp });
    if (who) c.who = who;
    if (col === "done" && before.column !== "done") {
      c.done_at = stamp;
      delete c.remind_at;
    }
    if (col !== "done") clearCancel(c);
    const ev = T.gateMove(before, c, input.proof, ctx.actor, stamp);
    const next = commitCard(tx, r, id, snap.data(), c, stamp, { actor: ctx.actor, op: "move", from: before.column, to: c.column });
    const trust = commitTrust(tx, r, trustSnap, ev, stamp, ctx.actor);
    return Object.assign({ ok: true, v: next.v, column: c.column }, gateInfo(c, trust));
  });
}

/* POST /api/action  (server.py apply_local + wake filter + debounce). */
async function applyAction(db, input, ctx) {
  const id = String(input.card_id || "general");
  const action = String(input.action || "");
  const text = String(input.text || "").trim().slice(0, R.MAX_TEXT);
  if (!R.CID.test(id)) throw new HttpError(400, "bad card_id");
  if (!R.ACTIONS.has(action)) throw new HttpError(400, "bad action");
  if (["reply", "ask", "remind", "correct"].includes(action) && !text) throw new HttpError(400, "empty text");
  if (action === "correct" && !T.isOren(ctx.actor)) throw new HttpError(403, "only Oren corrects a card");
  if (action === "correct" && id === "general") throw new HttpError(400, "correct needs a card");
  if (action === "cancel" && id === "general") throw new HttpError(400, "cancel needs a card");
  if (action === "cancel" && !T.isOren(ctx.actor) && !text) throw new HttpError(400, "a bot cancel needs a reason (text)");
  const wake = R.wantsWake(action, text);
  const author = T.authorOf(ctx.actor); // "oren" only for the hub session
  const r = refs(db);
  const nowMs = ctx.clock ? ctx.clock() : Date.now();

  if (action === "ping") return { ok: true, delivered: null, info: "saved" };

  return db.runTransaction(async (tx) => {
    // All reads first (Firestore transaction rule).
    const target = id === "general" ? r.meta() : r.card(id);
    const snap = await tx.get(target);
    if (!snap.exists) throw new HttpError(404, id === "general" ? "board_not_imported" : "no card " + id);
    const queued = wake ? await pendingOutboxFor(tx, db, id) : null;
    const trustSnap = id === "general" ? null : await tx.get(r.trust());
    let trust = null;
    const stamp = R.now(() => nowMs);
    let v = null;
    const gated = {};

    if (id === "general") {
      if (["reply", "ask", "remind"].includes(action)) {
        const general = (snap.data().general || []).slice();
        R.appendMsg(general, author, text, { ts: stamp, kind: action, keepOpen: action !== "reply" });
        tx.set(r.meta(), { general, updated: stamp }, { merge: true });
        audit(tx, r, { actor: ctx.actor, op: "action:" + action, card_id: "general", fields: ["general"] }, stamp);
      }
    } else {
      checkVersion(snap.data(), input.v);
      const before = Object.assign({ id }, snap.data());
      const c = Object.assign({}, before);
      let changed = false;
      let ev = null;
      if (action === "done") {
        c.column = "done";
        if (before.column !== "done") c.done_at = stamp;
        delete c.remind_at;
        c.updated = stamp;
        changed = true;
        clearCancel(c);
        ev = T.gateMove(before, c, input.proof, ctx.actor, stamp);
      } else if (action === "cancel") {
        // Close as cancelled: Done column, marked, no proof gate and no trust event
        // (nothing was claimed done). Reopen = move out of done, which clears the mark.
        c.column = "done";
        c.done_at = stamp;
        c.cancelled_at = stamp;
        c.cancelled_by = ctx.actor;
        delete c.remind_at;
        delete c.review_reason;
        delete c.done_by; // not a completion claim, so a later reopen is no trust miss
        c.updated = stamp;
        changed = true;
      } else if (action === "correct") {
        c.thread = (before.thread || []).map((m) => Object.assign({}, m));
        R.appendMsg(c.thread, "oren", text, { ts: stamp, kind: "correct" });
        c.updated = stamp;
        changed = true;
        const lane = before.done_by || (before.proof && before.proof.by);
        if (lane) ev = { type: "miss", lane, card_id: id, reason: "corrected" };
      } else if (["reply", "ask", "remind"].includes(action)) {
        c.thread = (before.thread || []).map((m) => Object.assign({}, m));
        R.appendMsg(c.thread, author, text, { ts: stamp, kind: action, keepOpen: action !== "reply" });
        c.updated = stamp;
        changed = true;
      }
      if (changed) v = commitCard(tx, r, id, snap.data(), c, stamp, { actor: ctx.actor, op: "action:" + action }).v;
      trust = commitTrust(tx, r, trustSnap, ev, stamp, ctx.actor);
      Object.assign(gated, gateInfo(c, trust));
    }

    if (!wake) return Object.assign({ ok: true, delivered: null, info: gated.gated ? "no proof: moved to Review" : "saved", v }, gated);
    const outboxId = enqueueEvent(tx, r, queued, id, author === "oren" ? { action, text, at: stamp } : { action, text, at: stamp, from: author }, nowMs, stamp);
    return Object.assign({ ok: true, delivered: null, info: "saved, Zaphod gets it in ~" + Math.round(R.DEBOUNCE_MS / 1000) + "s", v, outbox: outboxId }, gated);
  });
}

/* POST /api/cards  (board.py add; bots only). */
async function addCard(db, input, ctx) {
  const col = R.column(String(input.column || ""));
  const title = String(input.title || "").trim().slice(0, 500);
  if (!col) throw new HttpError(400, "bad column");
  if (!title) throw new HttpError(400, "empty title");
  let due, remind;
  try {
    due = R.parseDt(input.due);
    remind = R.parseDt(input.remind !== undefined ? input.remind : input.remind_at);
  } catch (err) {
    throw new HttpError(400, err.message);
  }
  const r = refs(db);
  return db.runTransaction(async (tx) => {
    const m = await tx.get(r.meta());
    if (!m.exists) throw new HttpError(503, "board_not_imported");
    const n = Number(m.data().next_id);
    if (!Number.isInteger(n) || n < 1) throw new HttpError(500, "bad next_id");
    const id = "c" + n;
    const clash = await tx.get(r.card(id));
    if (clash.exists) throw new HttpError(409, "id_taken", { id });
    const stamp = R.now(ctx.clock);
    const str = (x, max) => (x === undefined || x === null || x === "" ? undefined : String(x).slice(0, max || 500));
    const card = clean({
      id, column: col, title,
      estimate: str(input.estimate, 40), machine: str(input.machine, 80),
      owner: str(input.owner, 80) || (col === "on_it" ? "Zaphod" : undefined),
      who: str(input.who, 60), context: str(input.context, 4000),
      links: R.parseLinks(input.links || input.link), due: due || undefined, remind_at: remind || undefined,
      created: stamp, updated: stamp, thread: [],
    });
    const doc = Object.assign({}, card, { order: NEW_CARD_ORDER_BASE + n, v: 1 });
    tx.set(r.card(id), doc);
    tx.set(r.meta(), { next_id: n + 1, updated: stamp }, { merge: true });
    audit(tx, r, { actor: ctx.actor, op: "add", card_id: id, fields: Object.keys(card).sort(), v: 1 }, stamp);
    return Object.assign({ ok: true }, card, { v: 1 });
  });
}

const PATCH_KEYS = new Set(["v", "title", "estimate", "machine", "owner", "context", "who", "due", "remind_at", "remind",
  "links", "add_links", "clear_links", "column", "reminded", "reply", "proof"]);

/* PATCH /api/cards/{id}  (board.py update / move / done / set-due / set-remind /
   reminded / reply; bots only). */
async function patchCard(db, id, input, ctx) {
  if (!R.CID.test(id)) throw new HttpError(400, "bad card_id");
  const unknown = Object.keys(input).filter((k) => !PATCH_KEYS.has(k));
  if (unknown.length) throw new HttpError(400, "unknown fields: " + unknown.join(", "));
  const reply = input.reply;
  if (reply !== undefined) {
    if (!reply || typeof reply.text !== "string" || !reply.text.trim()) throw new HttpError(400, "reply.text required");
    if (reply.from !== undefined && typeof reply.from !== "string") throw new HttpError(400, "reply.from must be a string");
    // Only Oren's hub session speaks as Oren. Any other `from` is ignored: the author is the caller.
    if (reply.from !== undefined && T.laneId(reply.from) === "oren" && !T.isOren(ctx.actor)) throw new HttpError(403, "bots cannot post as oren");
  }
  const r = refs(db);

  if (id === "general") {
    const extra = Object.keys(input).filter((k) => k !== "reply" && k !== "v");
    if (extra.length || !reply) throw new HttpError(400, "general only takes reply");
    return db.runTransaction(async (tx) => {
      const m = await tx.get(r.meta());
      if (!m.exists) throw new HttpError(503, "board_not_imported");
      const stamp = R.now(ctx.clock);
      const general = (m.data().general || []).map((x) => Object.assign({}, x));
      const from = T.authorOf(ctx.actor);
      R.appendMsg(general, from, reply.text.trim().slice(0, 8000), { ts: stamp });
      tx.set(r.meta(), { general, updated: stamp }, { merge: true });
      audit(tx, r, { actor: ctx.actor, op: "reply", card_id: "general", fields: ["general"] }, stamp);
      return { ok: true, id: "general", thread_length: general.length };
    });
  }

  let col, due, remind;
  if (input.column !== undefined) {
    col = R.column(String(input.column));
    if (!col) throw new HttpError(400, "bad column");
  }
  try {
    if (input.due !== undefined) due = R.parseDt(input.due);
    const rv = input.remind_at !== undefined ? input.remind_at : input.remind;
    if (rv !== undefined) remind = R.parseDt(rv);
  } catch (err) {
    throw new HttpError(400, err.message);
  }

  return db.runTransaction(async (tx) => {
    const snap = await tx.get(r.card(id));
    if (!snap.exists) throw new HttpError(404, "no card " + id);
    const trustSnap = await tx.get(r.trust());
    const before = snap.data();
    checkVersion(before, input.v);
    const stamp = R.now(ctx.clock);
    const c = Object.assign({}, before);
    let touch = false;
    let ev = null;
    for (const f of ["title", "estimate", "machine", "owner", "context"]) {
      if (input[f] !== undefined && input[f] !== null) {
        c[f] = String(input[f]).slice(0, f === "context" ? 4000 : 500);
        touch = true;
      }
    }
    if (input.who !== undefined) {
      const w = input.who === null ? "" : String(input.who).trim();
      if (["", "none", "clear"].includes(w.toLowerCase())) delete c.who;
      else c.who = w.slice(0, 60);
      touch = true;
    }
    if (due !== undefined) { c.due = due; touch = true; }
    if (remind !== undefined) { c.remind_at = remind; delete c.reminded_at; touch = true; }
    if (input.clear_links) { c.links = []; touch = true; }
    if (input.links !== undefined) { c.links = R.parseLinks(input.links); touch = true; }
    if (input.add_links !== undefined) { c.links = (c.links || []).concat(R.parseLinks(input.add_links)); touch = true; }
    if (col !== undefined) {
      c.column = col;
      if (col === "done" && before.column !== "done") { c.done_at = stamp; delete c.remind_at; }
      if (col !== "done") clearCancel(c);
      ev = T.gateMove(Object.assign({ id }, before), c, input.proof, ctx.actor, stamp);
      touch = true;
    }
    if (reply !== undefined) {
      c.thread = (before.thread || []).map((m) => Object.assign({}, m));
      // The author is the caller, never a field it picks (PATCH is bot-only, so never "oren").
      const from = T.authorOf(ctx.actor);
      R.appendMsg(c.thread, from, reply.text.trim().slice(0, 8000), { ts: stamp });
      touch = true;
    }
    if (touch) c.updated = stamp;
    if (input.reminded) c.reminded_at = stamp; // board.py `reminded`: no touch
    const next = commitCard(tx, r, id, before, c, stamp, { actor: ctx.actor, op: "patch" });
    const trust = commitTrust(tx, r, trustSnap, ev, stamp, ctx.actor);
    return Object.assign(S.docToCard(next), { ok: true, id, v: next.v }, gateInfo(c, trust));
  });
}

/* ------------------------- webhook delivery -------------------------- */

/* One POST, 8 s timeout, same headers as server.py post_webhook. Never logs the key. */
function makePoster(getConfig, fetchImpl) {
  const f = fetchImpl || globalThis.fetch;
  return async function post(body) {
    const cfg = getConfig();
    if (!cfg || !cfg.url || !cfg.key) return { ok: false, info: "no webhook config" };
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 8000);
    try {
      const res = await f(cfg.url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + cfg.key, "X-Automation-Key": cfg.key },
        body: JSON.stringify(body),
        signal: ac.signal,
      });
      return { ok: res.status >= 200 && res.status < 300, info: "HTTP " + res.status };
    } catch (err) {
      return { ok: false, info: (err && err.name) || "error" };
    } finally {
      clearTimeout(timer);
    }
  };
}

async function setThreadStatus(db, cardId, from, to, ctx, note) {
  const r = refs(db);
  await db.runTransaction(async (tx) => {
    const target = cardId === "general" ? r.meta() : r.card(cardId);
    const snap = await tx.get(target);
    if (!snap.exists) return;
    const stamp = R.now(ctx.clock);
    const field = cardId === "general" ? "general" : "thread";
    const thread = (snap.data()[field] || []).map((m) => Object.assign({}, m));
    let n = 0;
    for (const m of thread) if (m.from === "oren" && from.includes(m.status)) { m.status = to; n++; }
    if (!n) return;
    if (cardId === "general") {
      tx.set(r.meta(), { general: thread, updated: stamp }, { merge: true });
      audit(tx, r, { actor: ctx.actor, op: "status:" + to, card_id: "general", fields: ["general"], note }, stamp);
    } else {
      const before = snap.data();
      commitCard(tx, r, cardId, before, Object.assign({}, before, { thread }), stamp, { actor: ctx.actor, op: "status:" + to, note });
    }
  });
}

/* Scheduled every minute: send due outbox docs, one POST each. */
async function flushOutbox(db, ctx) {
  const nowMs = ctx.clock ? ctx.clock() : Date.now();
  const log = ctx.log || console;
  const snap = await db.collection(OUTBOX).where("status", "in", ["pending", "sending"]).get();
  const ready = snap.docs.filter((d) => {
    const x = d.data();
    return (x.status === "pending" && (x.ready_ms || 0) <= nowMs) || (x.status === "sending" && (x.lease_ms || 0) < nowMs);
  }).slice(0, 25);
  const results = [];
  for (const doc of ready) {
    const claimed = await db.runTransaction(async (tx) => {
      const s = await tx.get(doc.ref);
      const x = s.data();
      const ok = s.exists && ((x.status === "pending" && (x.ready_ms || 0) <= nowMs) || (x.status === "sending" && (x.lease_ms || 0) < nowMs));
      if (!ok) return null;
      tx.update(doc.ref, { status: "sending", lease_ms: nowMs + LEASE_MS, attempts: (x.attempts || 0) + 1 });
      return Object.assign({}, x, { attempts: (x.attempts || 0) + 1 });
    });
    if (!claimed) continue;

    let body = claimed.body;
    if (claimed.kind === "action") {
      let card = null;
      if (claimed.card_id !== "general") {
        const cs = await refs(db).card(claimed.card_id).get();
        card = cs.exists ? Object.assign({ id: claimed.card_id }, cs.data()) : null;
      }
      body = Object.assign(R.merge(claimed.card_id, claimed.events || []), R.cardMeta(card), { origin: "cloud-board" });
    }
    const res = await ctx.post(body);
    const stamp = R.now(() => nowMs);
    if (res.ok) {
      await doc.ref.update({ status: "sent", sent_at: stamp, info: res.info, lease_ms: null });
      if (claimed.kind === "action") await setThreadStatus(db, claimed.card_id, ["pending"], "sent", ctx, doc.ref.id);
    } else {
      const failed = claimed.attempts >= MAX_ATTEMPTS;
      await doc.ref.update({
        status: failed ? "failed" : "pending", last_error: res.info, lease_ms: null,
        ready_ms: nowMs + 60000 * Math.pow(2, claimed.attempts - 1),
      });
      if (claimed.kind === "action") await setThreadStatus(db, claimed.card_id, ["pending"], "queued", ctx, doc.ref.id);
    }
    log.info && log.info("outbox " + doc.ref.id + " " + claimed.card_id + " -> " + (res.ok ? "sent" : "retry") + " (" + res.info + ")");
    results.push({ id: doc.ref.id, card_id: claimed.card_id, ok: res.ok, info: res.info, attempts: claimed.attempts });
  }
  return results;
}

/* --------------------------- reminders ------------------------------- */

/* reminders.py run_once. Guarded by meta/flags.reminders_enabled (default off)
   so it cannot double-fire with the box loop during the parallel run. */
async function runReminders(db, ctx) {
  const flags = await readFlags(db);
  if (!flags.reminders_enabled && !ctx.force) return { skipped: "reminders_enabled is false in meta/flags", sent: [] };
  const nowMs = ctx.clock ? ctx.clock() : Date.now();
  const cardsSnap = await db.collection(S.CARDS).get();
  const cards = cardsSnap.docs.map((d) => Object.assign({ id: d.id }, d.data()));
  const items = R.dueForReminders(cards, nowMs);
  const sent = [];
  const r = refs(db);
  for (const it of items) {
    const body = R.reminderPayload(it.card, it.field, it.when, it.tag);
    if (ctx.dryRun) { sent.push(body); continue; }
    const res = await ctx.post(body);
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(r.card(it.card.id));
      if (!snap.exists) return;
      const stamp = R.now(() => nowMs);
      if (!res.ok) {
        tx.set(r.outbox(), { card_id: it.card.id, kind: "reminder", origin: "cloud-board", body, status: "pending",
          first_at: stamp, ready_ms: nowMs + 60000, attempts: 1, last_error: res.info, created_ms: nowMs, updated_at: stamp });
      }
      const before = snap.data();
      commitCard(tx, r, it.card.id, before, Object.assign({}, before, { reminded_at: stamp }), stamp,
        { actor: "scheduler:reminders", op: "remind", note: res.ok ? "posted" : "queued: " + res.info });
    });
    sent.push(body);
  }
  return { sent };
}

/* ---------------------------- backup --------------------------------- */

function boardJsonText(board) {
  return JSON.stringify(board, null, 2) + "\n";
}

/* Nightly: the whole board in board.json format into backups/{YYYY-MM-DD}
   (keeps the last 30). The box copies the newest one into git. */
async function backupBoard(db, ctx) {
  const got = await readBoard(db, false);
  if (!got) return { skipped: "board_not_imported" };
  const text = boardJsonText(got.board);
  const nowMs = ctx.clock ? ctx.clock() : Date.now();
  const day = R.ilIso(new Date(nowMs)).slice(0, 10);
  const sha256 = crypto.createHash("sha256").update(text).digest("hex");
  await db.collection(BACKUPS).doc(day).set({ at: R.ilIso(new Date(nowMs)), sha256, cards: got.board.cards.length, board_json: text });
  const all = await db.collection(BACKUPS).get();
  const old = all.docs.map((d) => d.id).sort().reverse().slice(BACKUP_KEEP);
  for (const id of old) await db.collection(BACKUPS).doc(id).delete();
  return { day, sha256, cards: got.board.cards.length, bytes: Buffer.byteLength(text), pruned: old.length };
}

module.exports = {
  HttpError, OUTBOX, BACKUPS, MAX_ATTEMPTS,
  readBoard, getCard, readFlags, readTrust, setTrustLevel, moveCard, applyAction, addCard, patchCard,
  makePoster, flushOutbox, runReminders, backupBoard, boardJsonText,
};
