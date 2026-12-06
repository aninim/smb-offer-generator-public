/* Local preview of the gated hub.
 *
 *   DASHBOARD_PASSWORD='whatever-you-like-locally' node dev.js
 *
 * The password is read from the environment and never written anywhere. Use a
 * throwaway value locally; the real one only exists in Secret Manager.
 *
 * Cookies drop their Secure flag here because this listens on plain http, and
 * files are read fresh on every request so edits under private/ show up on
 * reload. Both differ from production, and only here. */

"use strict";

const http = require("node:http");

const { createGate } = require("./gate");

const password = process.env.DASHBOARD_PASSWORD;
if (!password) {
  console.error("DASHBOARD_PASSWORD is not set. Start with:");
  console.error("  DASHBOARD_PASSWORD='local-only-password' npm run dev");
  process.exit(1);
}

const port = Number(process.env.PORT || 8099);
const server = http.createServer(
  createGate({
    password,
    secureCookies: false,
    cacheFiles: false,
  })
);

server.listen(port, "127.0.0.1", () => {
  console.log("dashboard gate listening on http://127.0.0.1:" + port);
  console.log("sign in at http://127.0.0.1:" + port + "/login");
});
