/* Demo dashboard gate — thin copy of the aninim/board gate pattern.
 *
 * Framework-free so the same handler runs under Cloud Functions (index.js),
 * a local server (dev.js), and tests. Session cookie must be __session
 * (Hosting strips other cookie names before functions).
 */

"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const COOKIE_NAME = "__session";
const TOKEN_VERSION = "v1";
const KEY_SALT = "ks-board-demo/session-key/v1";
const KEY_PARAMS = { N: 16384, r: 8, p: 1 };
const DEFAULT_TTL_MS = 14 * 24 * 60 * 60 * 1000;
const MAX_BODY_BYTES = 8 * 1024;
const MAX_NEXT_LENGTH = 512;
const THROTTLE_WINDOW_MS = 10 * 60 * 1000;
const THROTTLE_MAX_FAILURES = 8;
const THROTTLE_MAX_KEYS = 2000;

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data:",
  "connect-src 'self'",
  "frame-ancestors 'self'",
  "form-action 'self'",
  "base-uri 'none'",
  "object-src 'none'",
].join("; ");

const CONTENT_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
};

function sha256(value) {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

function sameSecret(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  return crypto.timingSafeEqual(sha256(a), sha256(b));
}

const keyCache = new Map();

function signingKey(password) {
  const fingerprint = sha256(password).toString("hex");
  let key = keyCache.get(fingerprint);
  if (!key) {
    key = crypto.scryptSync(password, KEY_SALT, 32, KEY_PARAMS);
    keyCache.clear();
    keyCache.set(fingerprint, key);
  }
  return key;
}

function sign(password, payload) {
  return crypto.createHmac("sha256", signingKey(password)).update(payload, "utf8").digest("base64url");
}

function mintToken(password, expiresAtMs) {
  const payload = [TOKEN_VERSION, Math.floor(expiresAtMs / 1000), crypto.randomBytes(12).toString("base64url")].join(".");
  return payload + "." + sign(password, payload);
}

function tokenIsValid(password, token, nowMs) {
  if (typeof token !== "string" || token.length > 512) return false;
  const parts = token.split(".");
  if (parts.length !== 4) return false;
  const [version, expText, nonce, signature] = parts;
  if (version !== TOKEN_VERSION) return false;
  if (!/^\d{1,15}$/.test(expText) || !/^[A-Za-z0-9_-]{1,64}$/.test(nonce)) return false;
  if (Number(expText) * 1000 <= nowMs) return false;
  const expected = sign(password, [version, expText, nonce].join("."));
  const given = Buffer.from(signature, "utf8");
  const want = Buffer.from(expected, "utf8");
  return given.length === want.length && crypto.timingSafeEqual(given, want);
}

function readCookie(header, name) {
  if (typeof header !== "string") return null;
  for (const pair of header.split(";")) {
    const eq = pair.indexOf("=");
    if (eq === -1) continue;
    if (pair.slice(0, eq).trim() !== name) continue;
    return pair.slice(eq + 1).trim();
  }
  return null;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeNext(raw) {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > MAX_NEXT_LENGTH) return "/";
  if (raw[0] !== "/" || raw[1] === "/" || raw[1] === "\\") return "/";
  if (/[\\\s\x00-\x1f]/.test(raw)) return "/";
  if (raw === "/login" || raw.startsWith("/login?") || raw === "/logout") return "/";
  return raw;
}

function clientIp(req) {
  // Throttle key uses the first X-Forwarded-For hop, which is spoofable.
  // Fine for the empty demo; do not rely on this once the board holds real messages.
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length) return forwarded.split(",")[0].trim();
  return (req.socket && req.socket.remoteAddress) || "unknown";
}

function wantsHtml(req) {
  if (req.headers["sec-fetch-mode"] === "navigate") return true;
  return String(req.headers.accept || "").includes("text/html");
}

function readFields(req) {
  const body = req.body;
  if (body && typeof body === "object" && !Buffer.isBuffer(body) && !Array.isArray(body) && Object.keys(body).length) {
    return Promise.resolve(body);
  }
  if (Buffer.isBuffer(req.rawBody)) return Promise.resolve(parseForm(req.rawBody.toString("utf8")));
  if (Buffer.isBuffer(body)) return Promise.resolve(parseForm(body.toString("utf8")));
  if (typeof body === "string") return Promise.resolve(parseForm(body));

  return new Promise((resolve) => {
    let text = "";
    let overflowed = false;
    req.on("data", (chunk) => {
      if (overflowed) return;
      text += chunk;
      if (text.length > MAX_BODY_BYTES) {
        overflowed = true;
        text = "";
      }
    });
    req.on("end", () => resolve(parseForm(text)));
    req.on("error", () => resolve({}));
  });
}

function parseForm(text) {
  const fields = {};
  if (!text) return fields;
  for (const [key, value] of new URLSearchParams(text)) fields[key] = value;
  return fields;
}

function createThrottle() {
  const failures = new Map();
  return {
    blocked(key, nowMs) {
      const entry = failures.get(key);
      if (!entry) return 0;
      if (entry.resetAt <= nowMs) {
        failures.delete(key);
        return 0;
      }
      return entry.count >= THROTTLE_MAX_FAILURES ? Math.ceil((entry.resetAt - nowMs) / 1000) : 0;
    },
    fail(key, nowMs) {
      if (failures.size > THROTTLE_MAX_KEYS) failures.clear();
      const entry = failures.get(key);
      if (entry && entry.resetAt > nowMs) entry.count += 1;
      else failures.set(key, { count: 1, resetAt: nowMs + THROTTLE_WINDOW_MS });
    },
    pass(key) {
      failures.delete(key);
    },
  };
}

function resolveInside(root, urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch (err) {
    return null;
  }
  if (decoded.includes("\0")) return null;
  const resolved = path.resolve(root, "." + path.posix.normalize(decoded));
  if (resolved !== root && !resolved.startsWith(root + path.sep)) return null;
  return resolved;
}

function createFileReader(options) {
  const cache = options.cacheFiles === false ? null : new Map();
  return function read(filePath) {
    const cached = cache && cache.get(filePath);
    if (cached) return cached;
    let stat;
    try {
      stat = fs.statSync(filePath);
    } catch (err) {
      return null;
    }
    const target = stat.isDirectory() ? path.join(filePath, "index.html") : filePath;
    if (stat.isDirectory()) {
      try {
        if (!fs.statSync(target).isFile()) return null;
      } catch (err) {
        return null;
      }
    } else if (!stat.isFile()) {
      return null;
    }
    const body = fs.readFileSync(target);
    const file = {
      body,
      type: CONTENT_TYPES[path.extname(target).toLowerCase()] || "application/octet-stream",
      etag: '"' + crypto.createHash("sha256").update(body).digest("base64url").slice(0, 27) + '"',
    };
    if (cache) cache.set(filePath, file);
    return file;
  };
}

/**
 * @param {object} options
 * @param {string|function(): string} options.password
 * @param {string} [options.root]
 * @param {string} [options.loginRoot]
 * @param {boolean} [options.secureCookies]
 * @param {number} [options.sessionTtlMs]
 * @param {boolean} [options.cacheFiles]
 * @param {function(): number} [options.now]
 * @param {function} [options.api]
 * @param {string|function(): string} [options.botToken]
 */
function createGate(options) {
  const opts = options || {};
  const root = path.resolve(opts.root || path.join(__dirname, "private"));
  const loginRoot = path.resolve(opts.loginRoot || path.join(__dirname, "login"));
  const secureCookies = opts.secureCookies !== false;
  const ttlMs = opts.sessionTtlMs || DEFAULT_TTL_MS;
  const now = opts.now || Date.now;
  const readFile = createFileReader(opts);
  const readLoginFile = createFileReader({ cacheFiles: opts.cacheFiles });
  const throttle = createThrottle();

  function getPassword() {
    const value = typeof opts.password === "function" ? opts.password() : opts.password;
    return typeof value === "string" && value.length > 0 ? value : null;
  }

  function head(res, status, type, extra) {
    res.statusCode = status;
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
    res.setHeader("Content-Security-Policy", CSP);
    res.setHeader("Vary", "Cookie");
    res.setHeader("Cache-Control", "private, no-store");
    if (type) res.setHeader("Content-Type", type);
    for (const [name, value] of Object.entries(extra || {})) res.setHeader(name, value);
  }

  function send(req, res, status, type, body, extra) {
    head(res, status, type, extra);
    const buffer = Buffer.isBuffer(body) ? body : Buffer.from(String(body), "utf8");
    res.setHeader("Content-Length", String(buffer.length));
    if (req.method === "HEAD") return res.end();
    return res.end(buffer);
  }

  function setSession(res, password) {
    const expiresAt = now() + ttlMs;
    const attributes = [
      COOKIE_NAME + "=" + mintToken(password, expiresAt),
      "Path=/",
      "HttpOnly",
      "SameSite=Lax",
      "Max-Age=" + Math.floor(ttlMs / 1000),
    ];
    if (secureCookies) attributes.push("Secure");
    res.setHeader("Set-Cookie", attributes.join("; "));
  }

  function clearSession(res) {
    const attributes = [COOKIE_NAME + "=", "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
    if (secureCookies) attributes.push("Secure");
    res.setHeader("Set-Cookie", attributes.join("; "));
  }

  function getBotToken() {
    const value = typeof opts.botToken === "function" ? opts.botToken() : opts.botToken;
    return typeof value === "string" && value.length >= 32 ? value : null;
  }

  function hasBotToken(req) {
    const want = getBotToken();
    if (!want) return false;
    const auth = String(req.headers.authorization || "");
    const given = auth.startsWith("Bearer ") ? auth.slice(7).trim() : String(req.headers["x-board-token"] || "").trim();
    return given.length > 0 && sameSecret(given, want);
  }

  function hasSession(req, password) {
    return tokenIsValid(password, readCookie(req.headers.cookie, COOKIE_NAME), now());
  }

  function loginPage(req, res, status, fields) {
    const file = readLoginFile(path.join(loginRoot, "login.html"));
    if (!file) return send(req, res, 500, CONTENT_TYPES[".html"], "<h1>Login page missing</h1>");
    const error = fields.error ? '<p class="gate-error" role="alert">' + escapeHtml(fields.error) + "</p>" : "";
    const html = file.body
      .toString("utf8")
      .replace("{{ERROR}}", error)
      .replace("{{NEXT}}", escapeHtml(fields.next || "/"));
    return send(req, res, status, CONTENT_TYPES[".html"], html);
  }

  function redirect(req, res, status, location) {
    return send(req, res, status, CONTENT_TYPES[".txt"], "", { Location: location });
  }

  function deny(req, res, urlPath, search) {
    if (wantsHtml(req)) {
      const target = "/login?next=" + encodeURIComponent(urlPath + (search || ""));
      return redirect(req, res, 302, target);
    }
    return send(req, res, 401, CONTENT_TYPES[".json"], JSON.stringify({ error: "unauthenticated", login: "/login" }));
  }

  function serveGated(req, res, urlPath) {
    const filePath = resolveInside(root, urlPath);
    if (!filePath) return send(req, res, 400, CONTENT_TYPES[".txt"], "Bad request\n");
    const file = readFile(filePath);
    if (!file) return send(req, res, 404, CONTENT_TYPES[".txt"], "Not found\n");
    const caching = { "Cache-Control": "private, max-age=0, must-revalidate", ETag: file.etag };
    if (req.headers["if-none-match"] === file.etag) {
      head(res, 304, null, caching);
      return res.end();
    }
    return send(req, res, 200, file.type, file.body, caching);
  }

  async function route(req, res) {
    const method = req.method || "GET";
    const rawUrl = req.url || "/";
    const queryAt = rawUrl.indexOf("?");
    const urlPath = queryAt === -1 ? rawUrl : rawUrl.slice(0, queryAt);
    const search = queryAt === -1 ? "" : rawUrl.slice(queryAt);
    const query = new URLSearchParams(search);

    if (urlPath === "/healthz") {
      if (method !== "GET" && method !== "HEAD") return send(req, res, 405, CONTENT_TYPES[".txt"], "Method not allowed\n");
      const configured = getPassword() !== null;
      return send(req, res, configured ? 200 : 503, CONTENT_TYPES[".json"], JSON.stringify({ ok: configured, gate: configured ? "armed" : "unconfigured" }));
    }

    const password = getPassword();
    if (password === null) {
      console.error("DEMO_GATE_PASSWORD is not set - refusing to serve the hub");
      return send(req, res, 503, CONTENT_TYPES[".txt"], "The demo gate is not configured.\n");
    }

    if (urlPath === "/login.css") {
      const file = readLoginFile(path.join(loginRoot, "login.css"));
      if (!file) return send(req, res, 404, CONTENT_TYPES[".txt"], "Not found\n");
      return send(req, res, 200, file.type, file.body);
    }

    if (urlPath === "/login") {
      if (method === "GET" || method === "HEAD") {
        if (hasSession(req, password)) return redirect(req, res, 302, safeNext(query.get("next")));
        return loginPage(req, res, 200, { next: safeNext(query.get("next")), error: query.get("e") ? "Wrong password." : "" });
      }
      if (method !== "POST") return send(req, res, 405, CONTENT_TYPES[".txt"], "Method not allowed\n");

      const key = clientIp(req);
      const retryAfter = throttle.blocked(key, now());
      if (retryAfter) {
        return send(req, res, 429, CONTENT_TYPES[".html"], "<h1>Too many attempts</h1>", { "Retry-After": String(retryAfter) });
      }

      const fields = await readFields(req);
      const next = safeNext(fields.next);
      if (!sameSecret(String(fields.password || ""), password)) {
        throttle.fail(key, now());
        return loginPage(req, res, 401, { next, error: "Wrong password." });
      }
      throttle.pass(key);
      setSession(res, password);
      return redirect(req, res, 303, next);
    }

    if (urlPath === "/logout") {
      if (method !== "POST" && method !== "GET") return send(req, res, 405, CONTENT_TYPES[".txt"], "Method not allowed\n");
      clearSession(res);
      return redirect(req, res, 303, "/login");
    }

    if (opts.api && (urlPath === "/api" || urlPath.startsWith("/api/"))) {
      const json = (status, data, extra) => send(req, res, status, CONTENT_TYPES[".json"], JSON.stringify(data), extra);
      const isBot = hasBotToken(req);
      if (!isBot && !hasSession(req, password)) return json(401, { error: "unauthenticated", login: "/login" });
      const label = String(req.headers["x-board-actor"] || "").replace(/[^A-Za-z0-9_.-]/g, "").slice(0, 40);
      const actor = isBot ? "bot:" + (label || "unnamed") : "web";
      return opts.api(req, res, { method, urlPath, query, json, isBot, actor });
    }

    if (method !== "GET" && method !== "HEAD") return send(req, res, 405, CONTENT_TYPES[".txt"], "Method not allowed\n");
    if (!hasSession(req, password)) return deny(req, res, urlPath, search);
    return serveGated(req, res, urlPath);
  }

  return function handler(req, res) {
    return Promise.resolve()
      .then(() => route(req, res))
      .catch((error) => {
        console.error("demo gate failed", error);
        if (res.headersSent) return res.end();
        return send(req, res, 500, CONTENT_TYPES[".txt"], "Something went wrong.\n");
      });
  };
}

module.exports = { createGate, COOKIE_NAME, DEFAULT_TTL_MS, mintToken, tokenIsValid };
