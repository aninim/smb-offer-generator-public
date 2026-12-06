#!/usr/bin/env node
/* Off-Firebase Chatwoot → Firestore poller (Spark path).
 *
 * Requires:
 *   CHATWOOT_API_TOKEN          (fail closed if unset)
 *   GOOGLE_APPLICATION_CREDENTIALS  (service-account JSON outside git)
 *
 * Hard-pins Firestore to project ks-board-demo (never [host redacted]* / other projects).
 * Never put the token or service-account key in the static hosting bundle.
 */

"use strict";

const { createFirestoreBoardStore } = require("../lib/firestore-board-store");
const { createChatwootPoller } = require("../lib/chatwoot-poller");
const { resolvePinnedDemoProject } = require("../lib/pin-demo-project");

const pinned = resolvePinnedDemoProject();
if (!pinned.ok) {
  console.error(pinned.error);
  process.exit(1);
}

const project = pinned.projectId;

const store = createFirestoreBoardStore({ projectId: project });

const poller = createChatwootPoller(store, {
  intervalMs: Number(process.env.CHATWOOT_POLL_MS) || 30000,
  log: console,
});

if (!poller.enabled) {
  console.error(poller.reason);
  process.exit(1);
}

poller.start();
console.log("ks-board-demo poller writing to Firestore project=" + project);

let shuttingDown = false;
async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log("ks-board-demo poller shutting down (" + signal + "), waiting for in-flight tick");
  try {
    await poller.stop();
  } finally {
    process.exit(0);
  }
}
process.on("SIGINT", () => {
  shutdown("SIGINT");
});
process.on("SIGTERM", () => {
  shutdown("SIGTERM");
});
