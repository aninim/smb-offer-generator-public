/* Board semantics, ported 1:1 from the box board (ops/board: board.py,
 * server.py, reminders.py). Pure functions, no Firebase, so the API, the
 * scheduled functions and the tests share one definition.
 *
 * Times: the box writes ISO strings with a fixed +03:00 offset. Here every new
 * timestamp is ISO with the real Asia/Jerusalem offset (+03:00 in summer,
 * +02:00 in winter), seconds precision, so existing and new values sort and
 * parse the same way. */

"use strict";

const TZ = "Asia/Jerusalem";
const COLS = [["daily", "Daily"], ["needs_you", "Needs you"], ["waiting", "Waiting on others"], ["on_it", "I'm on it"], ["review", "Review (needs proof)"], ["later", "Later"], ["done", "Done"]];
const COLUMN_IDS = COLS.map((c) => c[0]);
const ALIAS = {
  daily: "daily", today: "daily", day: "daily",
  needs: "needs_you", you: "needs_you", n: "needs_you", needs_you: "needs_you",
  waiting: "waiting", w: "waiting", wait: "waiting", ext: "waiting", others: "waiting", waiting_on_others: "waiting",
  on: "on_it", onit: "on_it", o: "on_it", on_it: "on_it",
  review: "review", r: "review", proof: "review", needs_proof: "review",
  later: "later", l: "later", done: "done", d: "done", archive: "done",
};
const ACTIONS = new Set(["done", "cancel", "reply", "ask", "ping", "remind", "correct"]);
const CID = /^(general|c\d{1,5})$/;
const MAX_TEXT = 2000;
const DEBOUNCE_MS = 60 * 1000;
const REMIND_WINDOW_MS = 30 * 60 * 1000;
const REMINDER_SOURCE = "board-reminder-loop";

function column(name) {
  if (typeof name !== "string") return null;
  return ALIAS[name.toLowerCase().replace(/'/g, "").replace(/ /g, "_")] || null;
}

/* Offset of Asia/Jerusalem at a given instant, as "+03:00". */
function ilOffset(date) {
  const part = new Intl.DateTimeFormat("en-US", { timeZone: TZ, timeZoneName: "longOffset" })
    .formatToParts(date).find((p) => p.type === "timeZoneName");
  const m = /GMT([+-]\d{2}):?(\d{2})?/.exec(part ? part.value : "");
  return m ? m[1] + ":" + (m[2] || "00") : "+00:00";
}

function offsetMinutes(off) {
  const m = /^([+-])(\d{2}):(\d{2})$/.exec(off);
  return m ? (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3])) : 0;
}

/* Instant -> "YYYY-MM-DDTHH:MM:SS+03:00" in Israel time. */
function ilIso(date) {
  const d = date instanceof Date ? date : new Date(date);
  const off = ilOffset(d);
  const local = new Date(d.getTime() + offsetMinutes(off) * 60000);
  return local.toISOString().slice(0, 19) + off;
}

function now(clock) {
  return ilIso(new Date(clock ? clock() : Date.now()));
}

/* board.py parse_dt: "", none, null, clear -> null; date only -> 09:00; naive
   -> Israel time. Returns an ISO string or throws on garbage. */
function parseDt(value) {
  if (value === null || value === undefined) return null;
  let s = String(value).trim();
  if (["", "none", "null", "clear"].includes(s.toLowerCase())) return null;
  s = s.replace(" ", "T");
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) s += "T09:00";
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(s)) {
    // Naive wall time in Israel: guess with the offset 3h earlier, then correct.
    const asUtc = Date.parse(s + "Z");
    if (Number.isNaN(asUtc)) throw new Error("bad date " + value);
    let off = offsetMinutes(ilOffset(new Date(asUtc - 3 * 3600e3)));
    off = offsetMinutes(ilOffset(new Date(asUtc - off * 60000)));
    return ilIso(new Date(asUtc - off * 60000));
  }
  const t = Date.parse(s);
  if (Number.isNaN(t)) throw new Error("bad date " + value);
  return ilIso(new Date(t));
}

/* board.py fmt_dt: "Sun 11 Oct 15:41" in Israel time. */
function fmtDt(iso) {
  if (!iso) return "";
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ, weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date(iso)).map((p) => [p.type, p.value]));
  return parts.weekday + " " + parts.day + " " + parts.month + " " + parts.hour + ":" + parts.minute;
}

function parseLinks(list) {
  const out = [];
  for (const l of list || []) {
    if (l && typeof l === "object" && typeof l.url === "string") {
      out.push({ label: String(l.label || l.url).trim().slice(0, 200), url: l.url.trim().slice(0, 2000) });
      continue;
    }
    const s = String(l);
    let label = s, url = s;
    if (s.includes("=") && !s.startsWith("http")) {
      const i = s.indexOf("=");
      label = s.slice(0, i);
      url = s.slice(i + 1);
    }
    out.push({ label: label.trim().slice(0, 200), url: url.trim().slice(0, 2000) });
  }
  return out;
}

/* board.py append_msg, on a thread array (mutates it). */
function appendMsg(thread, from, text, opts) {
  const o = opts || {};
  const msg = { ts: o.ts, from, text };
  if (o.kind) msg.kind = o.kind;
  if (from === "oren") msg.status = o.status || "pending";
  if (from !== "oren" && !o.keepOpen) {
    for (const m of thread) if (m.from === "oren" && (m.status === "pending" || m.status === "queued")) m.status = "answered";
  }
  thread.push(msg);
  return msg;
}

/* server.py wants_wake. */
function wantsWake(action, text) {
  if (action === "ping") return false;
  if (action === "done" || action === "cancel") return Boolean(text);
  return ["reply", "ask", "remind", "correct"].includes(action) && Boolean(text);
}

/* server.py merge: coalesce buffered events for one card into one POST body. */
function merge(cardId, events) {
  const acts = events.map((e) => e.action);
  const same = new Set(acts).size === 1;
  const text = events.map((e) => (same ? e.text : "[" + e.action + "] " + e.text)).join("\n\n");
  const body = { card_id: cardId, action: acts[acts.length - 1], text };
  if (events.length > 1) body.events = events.map((e) => (e.from ? { action: e.action, text: e.text, at: e.at, from: e.from } : { action: e.action, text: e.text, at: e.at }));
  // A bot's ask/reply/remind is not Oren's words: say who sent it (Oren's stay unlabeled, as before).
  const bots = events.filter((e) => e.from && e.from !== "oren").map((e) => e.from);
  if (bots.length) body.from = bots[bots.length - 1];
  return body;
}

/* server.py card_meta. */
function cardMeta(card) {
  if (!card) return { owner: null };
  return { owner: card.owner === undefined ? null : card.owner, title: card.title, column: card.column };
}

/* reminders.py due_cards: one entry per card, earliest qualifying field. */
function dueForReminders(cards, nowMs, windowMs) {
  const w = windowMs === undefined ? REMIND_WINDOW_MS : windowMs;
  const hz = nowMs + w;
  const out = [];
  for (const c of cards) {
    if (c.column === "done") continue;
    const ra = c.reminded_at ? Date.parse(c.reminded_at) : null;
    const hits = [];
    for (const f of ["due", "remind_at"]) {
      if (!c[f]) continue;
      const t = Date.parse(c[f]);
      if (Number.isNaN(t)) continue;
      if (t > hz || (ra !== null && ra >= t - w)) continue;
      hits.push([t, f]);
    }
    if (hits.length) {
      hits.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1));
      const [t, f] = hits[0];
      out.push({ card: c, field: f, when: t, tag: t < nowMs ? "OVERDUE" : "soon" });
    }
  }
  return out;
}

/* reminders.py payload. */
function reminderPayload(card, field, whenMs, tag) {
  const label = field === "due" ? "due" : "reminder";
  return {
    card_id: card.id,
    action: "remind",
    text: "Reminder due: " + card.title + " (" + label + " " + fmtDt(new Date(whenMs).toISOString()) + " IL, " + tag + "). " +
      "Automatic board reminder: tell Oren in chat; this is not a request to set a new reminder.",
    source: REMINDER_SOURCE,
    title: card.title,
    owner: card.owner === undefined ? null : card.owner,
    field,
    when: ilIso(new Date(whenMs)),
    due: card.due === undefined ? null : card.due,
    remind_at: card.remind_at === undefined ? null : card.remind_at,
    tag,
  };
}

/* board.py due --hours: every due/remind field inside the window. */
function dueList(cards, nowMs, hours) {
  const hz = nowMs + hours * 3600e3;
  const out = [];
  for (const c of cards) {
    if (c.column === "done") continue;
    for (const f of ["due", "remind_at"]) {
      if (!c[f]) continue;
      const t = Date.parse(c[f]);
      if (Number.isNaN(t) || t > hz) continue;
      let tag = t < nowMs ? "OVERDUE" : "soon";
      if (c.reminded_at && Date.parse(c.reminded_at) >= t) tag = "reminded";
      out.push({ tag, field: f, when: c[f], when_il: fmtDt(c[f]), id: c.id, column: c.column, title: c.title, owner: c.owner || null });
    }
  }
  return out;
}

module.exports = {
  TZ, COLS, COLUMN_IDS, ALIAS, ACTIONS, CID, MAX_TEXT, DEBOUNCE_MS, REMIND_WINDOW_MS, REMINDER_SOURCE,
  column, ilIso, now, parseDt, fmtDt, parseLinks, appendMsg, wantsWake, merge, cardMeta,
  dueForReminders, reminderPayload, dueList,
};
