/* RETIRED from hosted Spark path (no Functions / Secret Manager on deploy).
 * Kept for local reference / optional Blaze experiments only.
 * Hosted demo uses public/ static shell + Firebase Auth + Firestore rules.
 */

"use strict";

const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");

const { createGate } = require("./gate");
const { createBoardApi } = require("./api/board");

const demoGatePassword = defineSecret("DEMO_GATE_PASSWORD");
const boardBotToken = defineSecret("BOARD_BOT_TOKEN");

const gate = createGate({
  password: () => demoGatePassword.value(),
  botToken: () => boardBotToken.value(),
  api: createBoardApi(),
});

exports.demogate = onRequest(
  {
    region: "us-central1",
    secrets: [demoGatePassword, boardBotToken],
    memory: "256MiB",
    maxInstances: 5,
    concurrency: 20,
    timeoutSeconds: 30,
    invoker: "public",
  },
  gate
);
