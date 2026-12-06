/* Firestore layout for the task board (schema 1).
 *
 *   cards/{id}   id = the board's own "c<n>". The card exactly as it sits in
 *                board.json (every field, thread array verbatim and in order),
 *                plus two storage fields:
 *                  order  position of the card in board.json's cards[] (keeps
 *                         both the global and the in-column order)
 *                  v      version, bumped on every write (optimistic concurrency
 *                         for the phase 2 write API)
 *   meta/board   {version, columns, next_id, general, updated} copied from the
 *                top level of board.json, plus schema, source_sha256, imported_at
 *   audit/{auto} append-only write log {at, actor, op, card_ids, ...}
 *
 * Pure functions only, no Firebase import, so the API, the import tool and the
 * tests share one definition of "the same board". */

"use strict";

const crypto = require("node:crypto");

const SCHEMA = 1;
const CARDS = "cards";
const META = "meta";
const META_DOC = "board";
const AUDIT = "audit";

/* Fields the storage layer adds to a card; never part of board.json. */
const CARD_STORAGE_FIELDS = ["order", "v"];
/* Top-level board.json fields kept in meta/board. */
const META_FIELDS = ["version", "columns", "next_id", "general", "updated"];
/* Fields meta/board carries that are about the import, not the board. */
const META_STORAGE_FIELDS = ["schema", "source_sha256", "imported_at"];

const CARD_ID = /^c\d{1,6}$/;

/* JSON with sorted keys at every level. Firestore hands maps back sorted, so
   comparing anything else would report false differences. */
function canonical(value) {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (value && typeof value === "object") {
    return "{" + Object.keys(value).sort().map((k) => JSON.stringify(k) + ":" + canonical(value[k])).join(",") + "}";
  }
  return JSON.stringify(value === undefined ? null : value);
}

function hash(value) {
  return crypto.createHash("sha256").update(canonical(value)).digest("hex").slice(0, 16);
}

function omit(obj, keys) {
  const out = {};
  for (const [k, v] of Object.entries(obj || {})) if (!keys.includes(k)) out[k] = v;
  return out;
}

/* board.json card -> Firestore doc body (without v). */
function cardToDoc(card, order) {
  return Object.assign({}, card, { order });
}

/* Firestore doc body -> board.json card. */
function docToCard(data) {
  return omit(data, CARD_STORAGE_FIELDS);
}

function boardToMeta(board) {
  const meta = {};
  for (const k of META_FIELDS) meta[k] = board[k] === undefined ? null : board[k];
  return meta;
}

/* Rebuild the board.json shape from Firestore data.
   withVersions adds each card's v (the API does, comparisons do not). */
function assembleBoard(metaData, cardDocs, withVersions) {
  const meta = omit(metaData, META_STORAGE_FIELDS);
  const docs = cardDocs.slice().sort((a, b) => {
    const oa = typeof a.order === "number" ? a.order : Infinity;
    const ob = typeof b.order === "number" ? b.order : Infinity;
    if (oa !== ob) return oa - ob;
    return String(a.id).localeCompare(String(b.id), "en", { numeric: true });
  });
  const cards = docs.map((d) => {
    const card = docToCard(d);
    if (withVersions && typeof d.v === "number") card.v = d.v;
    return card;
  });
  const board = {};
  for (const k of META_FIELDS) board[k] = meta[k] === undefined ? null : meta[k];
  board.cards = cards;
  return board;
}

/* Validation the import refuses to proceed without. Returns a list of errors. */
function validateBoard(board) {
  const errors = [];
  if (!board || !Array.isArray(board.cards)) return ["board.cards is not an array"];
  const columns = Array.isArray(board.columns) ? board.columns.map((c) => (c && c.id) || c) : [];
  if (!columns.length) errors.push("board.columns is empty");
  const seen = new Set();
  board.cards.forEach((c, i) => {
    const where = "cards[" + i + "]" + (c && c.id ? " (" + c.id + ")" : "");
    if (!c || typeof c !== "object") return errors.push(where + ": not an object");
    if (!CARD_ID.test(String(c.id))) errors.push(where + ": bad id");
    if (seen.has(c.id)) errors.push(where + ": duplicate id");
    seen.add(c.id);
    if (!columns.includes(c.column)) errors.push(where + ": unknown column " + c.column);
    if (typeof c.title !== "string") errors.push(where + ": missing title");
    if (c.thread !== undefined && !Array.isArray(c.thread)) errors.push(where + ": thread is not an array");
    for (const f of ["created", "updated", "due", "done_at", "cancelled_at", "remind_at", "reminded_at"]) {
      if (c[f] != null && Number.isNaN(Date.parse(c[f]))) errors.push(where + ": " + f + " is not a date");
    }
  });
  return errors;
}

function summarize(board) {
  const perColumn = {};
  for (const col of board.columns || []) perColumn[(col && col.id) || col] = 0;
  let threadEntries = 0;
  for (const c of board.cards) {
    perColumn[c.column] = (perColumn[c.column] || 0) + 1;
    threadEntries += Array.isArray(c.thread) ? c.thread.length : 0;
  }
  return {
    total: board.cards.length,
    perColumn,
    threadEntries,
    general: Array.isArray(board.general) ? board.general.length : 0,
    ids: board.cards.map((c) => c.id),
  };
}

module.exports = {
  SCHEMA, CARDS, META, META_DOC, AUDIT, CARD_STORAGE_FIELDS, META_FIELDS, META_STORAGE_FIELDS, CARD_ID,
  canonical, hash, omit, cardToDoc, docToCard, boardToMeta, assembleBoard, validateBoard, summarize,
};
