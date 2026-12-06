/* Cloud Functions entrypoint for the dashboard gate and the board.
 *
 * Firebase Hosting rewrites every path on the [host redacted]-dashboard site to
 * dashboardgate (see firebase.json), so this is the only way to reach the hub.
 * The three board* functions run on Cloud Scheduler.
 *
 * Function ids are all-lowercase on purpose: 2nd gen functions map onto Cloud
 * Run service names, and camelCase ids have a history of tripping that up. */

"use strict";

const { onRequest } = require("firebase-functions/v2/https");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const { defineSecret } = require("firebase-functions/params");

const { createGate } = require("./gate");
const { createBoardApi } = require("./board/api");

const dashboardPassword = defineSecret("DASHBOARD_PASSWORD");
const boardBotToken = defineSecret("BOARD_BOT_TOKEN");
const boardWebhookUrl = defineSecret("BOARD_WEBHOOK_URL");
const boardWebhookKey = defineSecret("BOARD_WEBHOOK_KEY");

/* Firestore through the Admin SDK, loaded on first use only so the static hub
   pages do not pay for it on a cold start. Security rules deny all client
   access; these service accounts are the only readers/writers. */
let db = null;
function getDb() {
  if (!db) {
    const { initializeApp, getApps } = require("firebase-admin/app");
    const { getFirestore } = require("firebase-admin/firestore");
    if (!getApps().length) initializeApp();
    db = getFirestore();
  }
  return db;
}

/* Secrets are passed as getters, not values: secret params can only be read
   once a request is in flight, never while the module loads for deploy. */
const gate = createGate({
  password: () => dashboardPassword.value(),
  botToken: () => boardBotToken.value(),
  api: createBoardApi({ getDb }),
});

exports.dashboardgate = onRequest(
  {
    region: "us-central1",
    secrets: [dashboardPassword, boardBotToken],
    memory: "256MiB",
    maxInstances: 5,
    concurrency: 20,
    timeoutSeconds: 30,
    invoker: "public",
  },
  gate
);

function poster() {
  const store = require("./board/store");
  return store.makePoster(() => ({ url: boardWebhookUrl.value(), key: boardWebhookKey.value() }));
}

const scheduled = { region: "us-central1", memory: "256MiB", maxInstances: 1, timeoutSeconds: 120, retryCount: 0 };

/* Debounced webhook events (reply/ask/remind from the board) -> intake routine. */
exports.boardoutbox = onSchedule(
  Object.assign({ schedule: "every 1 minutes", timeZone: "Asia/Jerusalem", secrets: [boardWebhookUrl, boardWebhookKey] }, scheduled),
  async () => {
    const out = await require("./board/store").flushOutbox(getDb(), { post: poster(), actor: "scheduler:outbox" });
    if (out.length) console.log("boardoutbox", JSON.stringify(out));
  }
);

/* reminders.py on Cloud Scheduler. Does nothing unless Firestore
   meta/flags.reminders_enabled is true (flip at cutover, see BOARD-FIRESTORE.md),
   so it cannot double-fire with the box board's reminder loop. */
exports.boardreminders = onSchedule(
  Object.assign({ schedule: "27,57 7-22 * * *", timeZone: "Asia/Jerusalem", secrets: [boardWebhookUrl, boardWebhookKey] }, scheduled),
  async () => {
    const out = await require("./board/store").runReminders(getDb(), { post: poster() });
    console.log("boardreminders", out.skipped ? "skipped: " + out.skipped : "sent " + out.sent.length + ": " + out.sent.map((b) => b.card_id).join(" "));
  }
);

/* Nightly snapshot in board.json format -> Firestore backups/{date}; the box
   copies the newest into git (tools/backup-to-git.sh). */
exports.boardbackup = onSchedule(
  Object.assign({ schedule: "30 3 * * *", timeZone: "Asia/Jerusalem" }, scheduled),
  async () => {
    const out = await require("./board/store").backupBoard(getDb(), {});
    console.log("boardbackup", JSON.stringify(out));
  }
);
