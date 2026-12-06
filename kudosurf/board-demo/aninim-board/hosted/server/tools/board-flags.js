#!/usr/bin/env node
/* Read or set the board's runtime flags in Firestore meta/flags.
 *
 *   node tools/board-flags.js                         # show
 *   node tools/board-flags.js reminders_enabled=false mode=parallel
 *   node tools/board-flags.js reminders_enabled=true  mode=live      # cutover
 *
 * reminders_enabled  boardreminders posts only when true (default false), so the
 *                    cloud loop cannot double-fire with the box loop.
 * mode               "parallel" shows the parallel-run banner on the Board tab;
 *                    "live" hides it.
 * Every change is written to audit/ with actor "tool:board-flags". ADC creds;
 * --grpc as in import-board.js. */

"use strict";

const args = process.argv.slice(2);
const grpc = args.includes("--grpc");
if (!grpc) require("./no-compress-fetch");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const R = require("../board/rules");

const ALLOWED = {
  reminders_enabled: (v) => (v === "true" ? true : v === "false" ? false : undefined),
  mode: (v) => (["parallel", "live"].includes(v) ? v : undefined),
};

(async () => {
  initializeApp({ projectId: "[host redacted]" });
  const db = getFirestore();
  if (!grpc) db.settings({ preferRest: true });
  const ref = db.collection("meta").doc("flags");
  const set = {};
  for (const a of args.filter((x) => x.includes("="))) {
    const [k, v] = a.split("=");
    if (!ALLOWED[k] || ALLOWED[k](v) === undefined) throw new Error("bad flag " + a);
    set[k] = ALLOWED[k](v);
  }
  if (Object.keys(set).length) {
    const at = R.now();
    await db.runTransaction(async (tx) => {
      const before = await tx.get(ref);
      tx.set(ref, Object.assign({}, set, { updated: at }), { merge: true });
      tx.set(db.collection("audit").doc(), { at, actor: "tool:board-flags", op: "flags", before: before.exists ? before.data() : null, set });
    });
  }
  const now = await ref.get();
  console.log(JSON.stringify(Object.assign({ reminders_enabled: false, mode: "parallel" }, now.exists ? now.data() : {}), null, 2));
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
