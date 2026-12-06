/* Board API behind the dashboard gate.
 *
 * gate.js calls this for /api/* only after it has authenticated the caller,
 * either by the hub session cookie (ctx.actor "web") or by the BOARD_BOT_TOKEN
 * bearer (ctx.isBot, actor "bot:<X-Board-Actor>"). Firestore is reached through
 * the injected getDb(); browsers never talk to Firestore.
 *
 *   GET    /api/board          board.json shape + per-card v (+ source, flags)
 *   POST   /api/move           {card_id, column, who?, v?}               web + bot
 *   POST   /api/action         {card_id|"general", action, text, v?}      web + bot
 *                               action cancel: close in done as cancelled (cancelled_at/by),
 *                               never deletes; bots must give a reason; reopen clears it
 *   GET    /api/cards/{id}     one card (or "general")                    web + bot
 *   POST   /api/cards          add a card (board.py add)                  bot
 *   PATCH  /api/cards/{id}     update/move/done/due/remind/reply          bot
 *   GET    /api/due?hours=24   board.py due                               web + bot
 *   GET    /api/export         {sha256, board_json} (backup / rollback)   bot
 *   GET    /api/deploy         {commit, deployedAt} of this build (deploy guard)  web + bot
 *   GET    /api/trust          per-bot trust lanes (level, streak) + policy  web + bot
 *   POST   /api/trust          {lane, level}: set a level (Oren only)     web
 *
 * Proof before done: a bot move to done without `proof` (URL / Drive / CI /
 * screenshot path) lands in `review` (see trust.js). Oren's moves are exempt.
 *
 * Every write needs `Content-Type: application/json` and `X-Board: 1` (a
 * cross-site form can set neither), and sends an optional `v`: when present and
 * stale the answer is 409 {error:"conflict", v:<current>}. */

"use strict";

const store = require("./store");

const MAX_JSON_BYTES = 32 * 1024;

/* Written by scripts/deploy-guard.cjs at deploy time (gitignored). The guard of the
   next deploy reads it back to refuse a deploy from a checkout older than live. */
function readDeployInfo() {
  try {
    const j = JSON.parse(require("node:fs").readFileSync(require("node:path").join(__dirname, "..", "deploy-info.json"), "utf8"));
    return { commit: String(j.commit || ""), deployedAt: String(j.deployedAt || ""), repo: String(j.repo || "") };
  } catch (_) {
    return { commit: null };
  }
}

function readJson(req) {
  const body = req.body;
  if (body && typeof body === "object" && !Buffer.isBuffer(body) && !Array.isArray(body) && Object.keys(body).length) {
    return Promise.resolve(body);
  }
  const parse = (text) => {
    if (!text || !text.trim()) return {};
    if (text.length > MAX_JSON_BYTES) throw new store.HttpError(413, "too big");
    let v;
    try {
      v = JSON.parse(text);
    } catch (err) {
      throw new store.HttpError(400, "bad json");
    }
    if (!v || typeof v !== "object" || Array.isArray(v)) throw new store.HttpError(400, "bad json");
    return v;
  };
  if (Buffer.isBuffer(req.rawBody)) return Promise.resolve().then(() => parse(req.rawBody.toString("utf8")));
  if (Buffer.isBuffer(body)) return Promise.resolve().then(() => parse(body.toString("utf8")));
  if (typeof body === "string") return Promise.resolve().then(() => parse(body));
  return new Promise((resolve, reject) => {
    let text = "";
    let over = false;
    req.on("data", (c) => {
      if (over) return;
      text += c;
      if (text.length > MAX_JSON_BYTES) over = true;
    });
    req.on("end", () => {
      if (over) return reject(new store.HttpError(413, "too big"));
      try {
        resolve(parse(text));
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", () => reject(new store.HttpError(400, "bad body")));
  });
}

function createBoardApi(options) {
  const getDb = options.getDb;
  const log = options.log || console;
  const clock = options.clock;

  async function route(req, ctx) {
    const { urlPath, method, query } = ctx;
    const db = getDb();
    const write = method !== "GET" && method !== "HEAD";
    const who = { actor: ctx.actor, clock };

    if (write) {
      const type = String(req.headers["content-type"] || "").split(";")[0].trim().toLowerCase();
      if (type !== "application/json") throw new store.HttpError(415, "content-type must be application/json");
      if (req.headers["x-board"] !== "1") throw new store.HttpError(403, "missing X-Board: 1 header");
    }
    const botOnly = () => {
      if (!ctx.isBot) throw new store.HttpError(403, "bot token required");
    };
    const allow = (...methods) => {
      if (!methods.includes(method) && !(method === "HEAD" && methods.includes("GET"))) {
        throw new store.HttpError(405, "method_not_allowed", { allow: methods.join(", ") });
      }
    };

    if (urlPath === "/api/board") {
      allow("GET");
      const got = await store.readBoard(db, true);
      if (!got) throw new store.HttpError(503, "board_not_imported");
      const flags = await store.readFlags(db);
      return Object.assign(got.board, {
        source: {
          store: "firestore", schema: got.meta.schema || null, imported_at: got.meta.imported_at || null,
          source_sha256: got.meta.source_sha256 || null, mode: flags.mode, reminders: flags.reminders_enabled ? "cloud" : "box",
        },
      });
    }
    if (urlPath === "/api/move") {
      allow("POST");
      return store.moveCard(db, await readJson(req), who);
    }
    if (urlPath === "/api/action") {
      allow("POST");
      return store.applyAction(db, await readJson(req), who);
    }
    if (urlPath === "/api/due") {
      allow("GET");
      const hours = Number(query.get("hours") || 24);
      if (!Number.isFinite(hours) || hours < 0 || hours > 24 * 366) throw new store.HttpError(400, "bad hours");
      const got = await store.readBoard(db, false);
      if (!got) throw new store.HttpError(503, "board_not_imported");
      const R = require("./rules");
      return { hours, items: R.dueList(got.board.cards, clock ? clock() : Date.now(), hours) };
    }
    if (urlPath === "/api/deploy") {
      allow("GET");
      return readDeployInfo();
    }
    if (urlPath === "/api/trust") {
      allow("GET", "POST");
      if (method === "GET" || method === "HEAD") return store.readTrust(db);
      return store.setTrustLevel(db, await readJson(req), who);
    }
    if (urlPath === "/api/export") {
      allow("GET");
      botOnly();
      const got = await store.readBoard(db, false);
      if (!got) throw new store.HttpError(503, "board_not_imported");
      const text = store.boardJsonText(got.board);
      return { sha256: require("node:crypto").createHash("sha256").update(text).digest("hex"), board_json: text };
    }
    if (urlPath === "/api/cards") {
      allow("POST");
      botOnly();
      return store.addCard(db, await readJson(req), who);
    }
    const m = /^\/api\/cards\/(general|c\d{1,5})$/.exec(urlPath);
    if (m) {
      allow("GET", "PATCH");
      if (method === "GET" || method === "HEAD") return store.getCard(db, m[1]);
      botOnly();
      return store.patchCard(db, m[1], await readJson(req), who);
    }
    throw new store.HttpError(404, "not_found");
  }

  return async function handle(req, res, ctx) {
    try {
      return ctx.json(200, await route(req, ctx));
    } catch (err) {
      if (err instanceof store.HttpError) {
        const extra = err.extra.allow ? { Allow: err.extra.allow } : undefined;
        const body = Object.assign({ error: err.code }, err.extra);
        delete body.allow;
        return ctx.json(err.status, body, extra);
      }
      log.error("board api failed", err);
      return ctx.json(503, { error: "board_unavailable" });
    }
  };
}

module.exports = { createBoardApi, readDeployInfo };
