/* Proof before done (change 2) and per-bot trust levels (change 3).
 *
 * Proof gate: when any actor other than Oren moves a card to done, it must send
 * `proof`: an http(s) URL (page, Drive link, CI run) or a screenshot/file path.
 * Without valid proof the card lands in `review` instead. Oren's own moves
 * (actor "web", the hub session) are exempt.
 *
 * Trust: one lane per bot (the X-Board-Actor name; falls back to the card
 * owner). Levels: L0 asks Oren at each step, L1 acts then reports, L2 acts
 * alone in its lane. Every lane starts at L1. A clean run (done with proof)
 * adds 1 to the streak; after PROMOTE_AFTER clean runs a promotion is
 * SUGGESTED, never applied: only Oren sets a level (POST /api/trust, web
 * only). A miss (Oren reopens or corrects a bot-done card) drops one level and
 * resets the streak. Sending and deleting stay "draft for Oren" at every level.
 *
 * Pure functions here; store.js calls them inside its transactions. */

"use strict";

const LEVELS = [
  { level: 0, name: "L0", meaning: "asks Oren at each step" },
  { level: 1, name: "L1", meaning: "acts, then reports" },
  { level: 2, name: "L2", meaning: "acts alone in its lane" },
];
const START_LEVEL = 1;
const MAX_LEVEL = 2;
const PROMOTE_AFTER = 10;
const HISTORY_KEEP = 20;
const CAPS = { send: "draft_for_oren", delete: "draft_for_oren" };
const DEFAULT_LANES = ["zaphod", "home", "inbox", "ilanel-web", "philippines-trip", "life-coach", "[host redacted]-cm", "mebot"];
const GENERIC_ACTORS = new Set(["", "board.py", "unnamed", "bot"]);
const TRUST_DOC = "trust";

const isOren = (actor) => actor === "web";

function laneId(s) {
  return String(s || "").trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9_.-]/g, "").slice(0, 40);
}

/* Who a thread message is from: "oren" only for Oren's hub session; a bot is its
 * normalized X-Board-Actor name, "bot" when it gave none (never "oren", never another
 * bot's name). QC 26 Oct 2026: replies used to take a caller-chosen `from`. */
function authorOf(actor) {
  if (isOren(actor)) return "oren";
  const label = laneId(String(actor || "").replace(/^bot:/, ""));
  return GENERIC_ACTORS.has(label) || label === "oren" ? "bot" : label;
}

/* Which bot lane an action belongs to. */
function laneOf(actor, card) {
  const label = laneId(String(actor || "").replace(/^bot:/, ""));
  if (!GENERIC_ACTORS.has(label)) return label;
  return laneId(card && card.owner) || "unnamed";
}

/* "url" | "drive" | "ci" | "screenshot" | null */
function proofKind(value) {
  if (typeof value !== "string") return null;
  const v = value.trim();
  if (!v || v.length > 2000 || /\s/.test(v)) return null;
  if (/^https?:\/\/[^/\s]+\.[^/\s]+/i.test(v)) {
    if (/^https:\/\/(drive|docs)\.google\.com\//i.test(v)) return "drive";
    if (/\/actions\/runs\/\d+|\/-\/(pipelines|jobs)\/\d+|\/checks(\?|$|\/)|\/runs\/\d+/i.test(v)) return "ci";
    return "url";
  }
  if (/^(\/|~\/|[A-Za-z]:\\)[^\0]+\.(png|jpe?g|webp|gif|pdf|mp4|webm)$/i.test(v)) return "screenshot";
  return null;
}

function newLane(stamp) {
  return { level: START_LEVEL, streak: 0, clean_total: 0, misses: 0, promotion_suggested: false, since: stamp, history: [] };
}

function lanesView(data) {
  const lanes = Object.assign({}, (data && data.lanes) || {});
  for (const id of DEFAULT_LANES) if (!lanes[id]) lanes[id] = newLane(null);
  const out = {};
  for (const id of Object.keys(lanes).sort()) {
    const l = Object.assign(newLane(null), lanes[id]);
    out[id] = Object.assign(l, { name: "L" + l.level, to_suggestion: Math.max(0, PROMOTE_AFTER - l.streak) });
  }
  return out;
}

function policy() {
  return { levels: LEVELS, start_level: START_LEVEL, promote_after: PROMOTE_AFTER, auto_promote: false, caps: CAPS };
}

/* Apply one event to the trust doc data; returns a new object. */
function applyEvent(data, ev, stamp) {
  const lanes = Object.assign({}, (data && data.lanes) || {});
  const l = Object.assign(newLane(stamp), lanes[ev.lane] || {});
  l.history = (l.history || []).slice();
  if (ev.type === "clean") {
    l.streak += 1;
    l.clean_total += 1;
    l.last_clean_at = stamp;
    if (l.streak >= PROMOTE_AFTER && l.level < MAX_LEVEL) l.promotion_suggested = true;
  } else if (ev.type === "miss") {
    l.level = Math.max(0, l.level - 1);
    l.streak = 0;
    l.misses += 1;
    l.promotion_suggested = false;
    l.last_miss = { at: stamp, card_id: ev.card_id, reason: ev.reason };
  } else if (ev.type === "set_level") {
    l.level = ev.level;
    l.streak = 0;
    l.promotion_suggested = false;
  }
  l.history.push({ at: stamp, type: ev.type, card_id: ev.card_id || null, level: l.level, streak: l.streak });
  l.history = l.history.slice(-HISTORY_KEEP);
  lanes[ev.lane] = l;
  return Object.assign({}, data || {}, { lanes, updated: stamp });
}

/* Gate a column change. Mutates `c` (the new card body) and returns the trust
   event to record, or null. `before` is the stored card. */
function gateMove(before, c, proof, actor, stamp) {
  const from = before.column, to = c.column;
  if (isOren(actor)) {
    // Oren reopening / sending back a card a bot claimed done is a miss.
    if ((from === "done" || from === "review") && to !== "done" && to !== "review" && before.done_by) {
      delete c.done_at;
      delete c.done_by;
      return { type: "miss", lane: before.done_by, card_id: before.id, reason: "reopened" };
    }
    if (to === "done" && from === "review") delete c.review_reason; // Oren approves without proof: no streak
    return null;
  }
  if (to !== "done" || from === "done") return null;
  const lane = laneOf(actor, before);
  const kind = proofKind(proof);
  c.done_by = lane;
  if (!kind) {
    c.column = "review";
    c.review_reason = proof === undefined || proof === null || proof === "" ? "no proof" : "proof not a URL or file path";
    delete c.done_at;
    return null;
  }
  delete c.review_reason;
  c.proof = { value: proof.trim(), kind, by: lane, at: stamp };
  return { type: "clean", lane, card_id: before.id };
}

module.exports = {
  LEVELS, START_LEVEL, MAX_LEVEL, PROMOTE_AFTER, CAPS, DEFAULT_LANES, TRUST_DOC,
  isOren, authorOf, laneId, laneOf, proofKind, newLane, lanesView, policy, applyEvent, gateMove,
};
