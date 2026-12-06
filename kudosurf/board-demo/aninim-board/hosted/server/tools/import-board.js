#!/usr/bin/env node
/* Import the box board (board.json) into Firestore, then verify.
 *
 *   node tools/import-board.js --dry-run                  # plan only, no writes
 *   node tools/import-board.js                            # write + verify
 *   node tools/import-board.js --verify-only              # compare only
 *   FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 node tools/import-board.js   # emulator
 *
 * Options: --file <board.json> (default /workspace/ops/board/board.json)
 *          --project <id> (default [host redacted])  --prune (delete cards/{id} that are
 *          no longer in the file; off by default)  --json (print the report as JSON)
 *
 * Credentials: Application Default Credentials (gcloud ADC on the box). Talks to
 * Firestore over REST with uncompressed responses (see no-compress-fetch.js);
 * --grpc turns that off for machines without the box's egress quirk.
 *
 * Idempotent: a card is written only when its content differs from what is in
 * Firestore, and then with v = old v + 1. A second run against an unchanged file
 * writes nothing. The file is read once into memory and hashed, so a box board
 * write during the run cannot produce a half-old/half-new import; the hash is
 * stored in meta/board.source_sha256.
 *
 * Verification re-reads Firestore and compares against the file: total, per
 * column counts, id set, thread entry count, general thread, per-card content
 * hash, and the whole reassembled board. Any mismatch exits 2. */

"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const S = require("../board/schema");

function parseArgs(argv) {
  const a = { file: "/workspace/ops/board/board.json", project: "[host redacted]", dryRun: false, verifyOnly: false, prune: false, json: false, grpc: false };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--file") a.file = argv[++i];
    else if (k === "--project") a.project = argv[++i];
    else if (k === "--dry-run") a.dryRun = true;
    else if (k === "--verify-only") a.verifyOnly = true;
    else if (k === "--prune") a.prune = true;
    else if (k === "--json") a.json = true;
    else if (k === "--grpc") a.grpc = true;
    else throw new Error("unknown option " + k);
  }
  return a;
}

async function readFirestore(db) {
  const [metaSnap, cardsSnap] = await Promise.all([
    db.collection(S.META).doc(S.META_DOC).get(),
    db.collection(S.CARDS).get(),
  ]);
  const cards = new Map();
  for (const d of cardsSnap.docs) cards.set(d.id, Object.assign({ id: d.id }, d.data()));
  return { meta: metaSnap.exists ? metaSnap.data() : null, cards };
}

function plan(board, current) {
  const writes = [];
  const unchanged = [];
  board.cards.forEach((card, order) => {
    const want = S.cardToDoc(card, order);
    const have = current.cards.get(card.id);
    if (have && S.canonical(S.omit(have, ["v"])) === S.canonical(want)) return unchanged.push(card.id);
    const v = have && typeof have.v === "number" ? have.v + 1 : 1;
    writes.push({ id: card.id, doc: Object.assign({}, want, { v }), isNew: !have });
  });
  const fileIds = new Set(board.cards.map((c) => c.id));
  const extra = [...current.cards.keys()].filter((id) => !fileIds.has(id));
  const wantMeta = S.boardToMeta(board);
  const metaChanged = !current.meta || S.canonical(S.omit(current.meta, S.META_STORAGE_FIELDS)) !== S.canonical(wantMeta);
  return { writes, unchanged, extra, wantMeta, metaChanged };
}

function verify(board, current) {
  const fromStore = S.assembleBoard(current.meta || {}, [...current.cards.values()], false);
  const a = S.summarize(board);
  const b = S.summarize(fromStore);
  const rows = [];
  const row = (check, file, store) => rows.push({ check, file, firestore: store, ok: S.canonical(file) === S.canonical(store) });
  row("total cards", a.total, b.total);
  for (const col of Object.keys(Object.assign({}, a.perColumn, b.perColumn))) row("column " + col, a.perColumn[col] || 0, b.perColumn[col] || 0);
  row("thread entries (all cards)", a.threadEntries, b.threadEntries);
  row("general thread entries", a.general, b.general);
  row("id set (sha)", S.hash([...a.ids].sort()), S.hash([...b.ids].sort()));
  row("card order (sha)", S.hash(a.ids), S.hash(b.ids));
  const storeById = new Map(fromStore.cards.map((c) => [c.id, c]));
  const mismatched = board.cards.filter((c) => S.hash(c) !== S.hash(storeById.get(c.id) || null)).map((c) => c.id);
  row("cards with differing content", 0, mismatched.length);
  row("meta (columns,next_id,general,updated)", S.hash(S.boardToMeta(board)), S.hash(S.boardToMeta(fromStore)));
  row("whole board (sha)", S.hash(board), S.hash(fromStore));

  // Spot checks: first, last, longest thread, and a few in between.
  const byLen = board.cards.slice().sort((x, y) => (y.thread || []).length - (x.thread || []).length);
  const picks = [...new Set([board.cards[0], byLen[0], byLen[1], board.cards[Math.floor(board.cards.length / 2)], board.cards[board.cards.length - 1]].filter(Boolean).map((c) => c.id))];
  const spot = picks.map((id) => {
    const f = board.cards.find((c) => c.id === id);
    const s = storeById.get(id);
    const doc = current.cards.get(id) || {};
    return {
      id,
      column: f.column + (s && s.column !== f.column ? " != " + s.column : ""),
      thread_file: (f.thread || []).length,
      thread_firestore: s ? (s.thread || []).length : null,
      last_ts_match: s ? S.canonical((f.thread || []).slice(-1)) === S.canonical((s.thread || []).slice(-1)) : false,
      hash_match: s ? S.hash(f) === S.hash(s) : false,
      v: doc.v == null ? null : doc.v,
      title: f.title.slice(0, 48),
    };
  });
  const ok = rows.every((r) => r.ok) && spot.every((r) => r.hash_match) && mismatched.length === 0;
  return { ok, rows, spot, mismatched };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const raw = fs.readFileSync(args.file);
  const sha256 = crypto.createHash("sha256").update(raw).digest("hex");
  const board = JSON.parse(raw.toString("utf8"));
  const errors = S.validateBoard(board);
  if (errors.length) {
    console.error("board.json failed validation:\n  " + errors.join("\n  "));
    process.exit(1);
  }

  if (!args.grpc) require("./no-compress-fetch");
  const { initializeApp, getApps } = require("firebase-admin/app");
  const { getFirestore } = require("firebase-admin/firestore");
  if (!getApps().length) initializeApp({ projectId: args.project });
  const db = getFirestore();
  if (!args.grpc) db.settings({ preferRest: true });
  const target = process.env.FIRESTORE_EMULATOR_HOST ? "emulator " + process.env.FIRESTORE_EMULATOR_HOST : "project " + args.project;

  const before = await readFirestore(db);
  const p = plan(board, before);
  const report = {
    target, file: args.file, sha256, mode: args.verifyOnly ? "verify-only" : args.dryRun ? "dry-run" : "write",
    file_summary: (() => { const s = S.summarize(board); delete s.ids; return s; })(),
    plan: { new: p.writes.filter((w) => w.isNew).length, changed: p.writes.filter((w) => !w.isNew).length, unchanged: p.unchanged.length,
      meta_changed: p.metaChanged, extra_in_firestore: p.extra, prune: args.prune },
  };

  if (!args.dryRun && !args.verifyOnly && (p.writes.length || p.metaChanged || (args.prune && p.extra.length))) {
    const { FieldValue } = require("firebase-admin/firestore");
    const now = new Date().toISOString();
    const ops = [];
    for (const w of p.writes) ops.push((b) => b.set(db.collection(S.CARDS).doc(w.id), w.doc));
    if (args.prune) for (const id of p.extra) ops.push((b) => b.delete(db.collection(S.CARDS).doc(id)));
    ops.push((b) => b.set(db.collection(S.META).doc(S.META_DOC), Object.assign({}, p.wantMeta, { schema: S.SCHEMA, source_sha256: sha256, imported_at: now })));
    ops.push((b) => b.set(db.collection(S.AUDIT).doc(), {
      at: now, server_at: FieldValue.serverTimestamp(), actor: "import:tools/import-board.js", op: "import",
      source: args.file, source_sha256: sha256,
      card_ids: p.writes.map((w) => w.id), new: report.plan.new, changed: report.plan.changed,
      pruned: args.prune ? p.extra : [], total: board.cards.length,
    }));
    for (let i = 0; i < ops.length; i += 450) {
      const batch = db.batch();
      ops.slice(i, i + 450).forEach((op) => op(batch));
      await batch.commit();
    }
    report.written = { cards: p.writes.length, pruned: args.prune ? p.extra.length : 0, meta: 1, audit: 1 };
  } else {
    report.written = { cards: 0, pruned: 0, meta: 0, audit: 0 };
  }

  if (args.dryRun) {
    report.would_write = p.writes.map((w) => w.id + (w.isNew ? " (new, v1)" : " (v" + w.doc.v + ")"));
  } else {
    report.verify = verify(board, await readFirestore(db));
  }

  if (args.json) console.log(JSON.stringify(report, null, 2));
  else {
    const { verify: v, ...head } = report;
    console.log(JSON.stringify(head, null, 2));
    if (v) {
      console.table(v.rows);
      console.table(v.spot);
      console.log(v.ok ? "VERIFY OK" : "VERIFY FAILED: " + v.mismatched.join(", "));
    }
  }
  if (report.verify && !report.verify.ok) process.exit(2);
}

if (require.main === module) {
  main().catch((err) => {
    console.error("import failed:", err && err.message ? err.message : err);
    process.exit(1);
  });
}

module.exports = { plan, verify, parseArgs };
