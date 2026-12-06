#!/usr/bin/env node
/* Seed Firestore tickets from synthetic Chatwoot fixtures only.
 *
 * Does NOT talk to live Chatwoot or production. Refuses unless
 * KS_BOARD_SEED_CONFIRM=1. Hard-pins Firestore to project ks-board-demo
 * via pin-demo-project (same guard as poller.js).
 *
 *   GOOGLE_APPLICATION_CREDENTIALS=../secrets/ks-board-demo-sa.json \
 *   KS_BOARD_SEED_CONFIRM=1 node scripts/seed-fixtures.js
 */

"use strict";

const fs = require("node:fs");
const path = require("node:path");

const { createFirestoreBoardStore } = require("../lib/firestore-board-store");
const { resolvePinnedDemoProject } = require("../lib/pin-demo-project");

const FIXTURE_DIR = path.join(__dirname, "..", "fixtures", "chatwoot");

function die(msg) {
  console.error("seed-fixtures: " + msg);
  process.exit(1);
}

async function main() {
  if (process.env.KS_BOARD_SEED_CONFIRM !== "1") {
    die("set KS_BOARD_SEED_CONFIRM=1 to run (synthetic fixtures only; never prod data)");
  }

  const pinned = resolvePinnedDemoProject();
  if (!pinned.ok) {
    die(pinned.error);
  }
  const project = pinned.projectId;

  const files = fs
    .readdirSync(FIXTURE_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort();
  if (!files.length) die("no fixtures in " + FIXTURE_DIR);

  const store = createFirestoreBoardStore({ projectId: project });
  let upserted = 0;
  for (const file of files) {
    const payload = JSON.parse(fs.readFileSync(path.join(FIXTURE_DIR, file), "utf8"));
    const card = await store.upsertFromChatwoot(payload, { origin: "seed", demo_tag: "fixture:" + file });
    console.log("seeded", file, "→", card.id, card.channel);
    upserted += 1;
  }
  console.log("seed-fixtures: ok (" + upserted + " tickets from synthetic fixtures)");
}

main().catch((err) => {
  const msg = err && err.message != null ? String(err.message) : String(err);
  const code = err && err.code != null ? String(err.code) : "";
  console.error("seed-fixtures:", msg + (code ? " [" + code + "]" : ""));
  process.exit(1);
});
