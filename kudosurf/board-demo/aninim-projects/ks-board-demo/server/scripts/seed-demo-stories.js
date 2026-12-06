#!/usr/bin/env node
/* Seed Firestore with KS demo story cards (no Chatwoot).
 *
 *   GOOGLE_APPLICATION_CREDENTIALS=../secrets/ks-board-demo-sa.json \
 *   KS_BOARD_SEED_CONFIRM=1 node scripts/seed-demo-stories.js
 */

"use strict";

const admin = require("firebase-admin");
const { resolvePinnedDemoProject } = require("../lib/pin-demo-project");
const { normalizeTicket } = require("../lib/ticket-schema");
const { demoStoryCards } = require("../lib/demo-story-cards");

function die(msg) {
  console.error("seed-demo-stories: " + msg);
  process.exit(1);
}

async function main() {
  if (process.env.KS_BOARD_SEED_CONFIRM !== "1") {
    die("set KS_BOARD_SEED_CONFIRM=1 to run (demo stories only; never prod data)");
  }

  const pinned = resolvePinnedDemoProject();
  if (!pinned.ok) die(pinned.error);
  const projectId = pinned.projectId;

  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
      projectId,
    });
  }
  const db = admin.firestore();
  const now = new Date().toISOString();
  let upserted = 0;

  for (const raw of demoStoryCards()) {
    const card = normalizeTicket({
      ...raw,
      created_at: raw.created_at || now,
      updated_at: raw.updated_at || now,
      origin: "seed",
    });
    const id = card.id || raw.id;
    await db.collection("tickets").doc(id).set(card, { merge: true });
    console.log("seeded", id, card.channel, card.owner, card.topic);
    upserted += 1;
  }

  console.log("seed-demo-stories: ok (" + upserted + " story tickets → " + projectId + ")");
}

main().catch((err) => {
  const msg = err && err.message != null ? String(err.message) : String(err);
  console.error("seed-demo-stories:", msg);
  process.exit(1);
});
