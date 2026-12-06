/* Local preview of the gated KS demo board + optional Chatwoot poller.
 *
 *   DEMO_GATE_PASSWORD='local-only' npm run dev
 *   CHATWOOT_API_TOKEN=… DEMO_GATE_PASSWORD='local-only' npm run dev   # enables poller
 *
 * Password / token from env only — never commit real values.
 * Token must stay server-side (this process); browser never sees it.
 */

"use strict";

const http = require("node:http");

const { createGate } = require("./gate");
const { createBoardApi } = require("./api/board");
const { createBoardStore } = require("./lib/board-store");
const { createChatwootPoller } = require("./lib/chatwoot-poller");

const password = process.env.DEMO_GATE_PASSWORD;
if (!password) {
  console.error("DEMO_GATE_PASSWORD is not set. Start with:");
  console.error("  DEMO_GATE_PASSWORD='local-only-password' npm run dev");
  process.exit(1);
}

const store = createBoardStore();
const api = createBoardApi({ store });

const poller = createChatwootPoller(store, {
  intervalMs: Number(process.env.CHATWOOT_POLL_MS) || 30000,
  log: console,
});

if (poller.enabled) {
  poller.start();
} else {
  console.warn(poller.reason);
  console.warn("Continuing without Chatwoot poll — board stays in-memory/empty until POST /api/ingest/chatwoot.");
}

const port = Number(process.env.PORT || 8099);
const server = http.createServer(
  createGate({
    password,
    secureCookies: false,
    cacheFiles: false,
    api,
  })
);

server.listen(port, "127.0.0.1", () => {
  console.log("ks-board-demo gate listening on http://127.0.0.1:" + port);
  console.log("sign in at http://127.0.0.1:" + port + "/login");
});

function shutdown() {
  poller.stop();
  server.close();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
