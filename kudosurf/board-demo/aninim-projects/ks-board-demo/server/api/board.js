/* /api/* for the KS demo board — in-memory store, ticket schema v1. */

"use strict";

const { COLUMNS } = require("../lib/chatwoot-config");
const { createBoardStore } = require("../lib/board-store");

const EMPTY_COLUMNS = COLUMNS.map((c) => ({ ...c }));

function emptyBoard() {
  return createBoardStore().snapshot();
}

function createBoardApi(options) {
  const store = (options && options.store) || createBoardStore();

  return async function api(req, res, ctx) {
    const { method, urlPath, json } = ctx;

    if (urlPath === "/api/health" || urlPath === "/api/board/health") {
      if (method !== "GET" && method !== "HEAD") return json(405, { error: "method_not_allowed" });
      return json(200, { ok: true, demo: true, board: "ks-ticket-v1" });
    }

    if (urlPath === "/api/board") {
      if (method !== "GET" && method !== "HEAD") return json(405, { error: "method_not_allowed" });
      return json(200, store.snapshot());
    }

    if (urlPath === "/api/ingest/chatwoot" && method === "POST") {
      // Local/dev proxy only — body is a Chatwoot-shaped payload. Not a public webhook.
      let body = "";
      for await (const chunk of req) body += chunk;
      let payload;
      try {
        payload = JSON.parse(body || "{}");
      } catch {
        return json(400, { error: "invalid_json" });
      }
      try {
        const card = store.upsertFromChatwoot(payload, { origin: "live" });
        return json(200, { ok: true, card });
      } catch (err) {
        const status = err.code === "INGEST_UNKNOWN_INBOX" ? 422 : 400;
        return json(status, { error: err.code || "ingest_failed", message: err.message });
      }
    }

    return json(404, { error: "not_found", path: urlPath });
  };
}

module.exports = { createBoardApi, emptyBoard, EMPTY_COLUMNS, createBoardStore };
