/* Gate behaviour, end to end over real HTTP.
 *
 *   cd dashboard/server && npm test
 *
 * No dependencies and no Firebase: the gate handler is mounted on a bare
 * node http server with a fixture password. FIXTURE_PASSWORD below is a test
 * value invented for this file — the real password lives only in Secret
 * Manager and must never be written down here. */

"use strict";

const assert = require("node:assert/strict");
const http = require("node:http");
const { after, describe, it } = require("node:test");

const { createGate, mintToken } = require("../gate");

const FIXTURE_PASSWORD = "fixture-password-not-the-real-one";

const servers = [];

after(() => {
  for (const server of servers) server.close();
});

/* A fresh gate per test: the login throttle is per-instance, so sharing one
   server would let one test's failed logins block another's. */
async function start(options) {
  const gate = createGate(Object.assign({ password: FIXTURE_PASSWORD }, options || {}));
  const server = http.createServer(gate);
  servers.push(server);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = "http://127.0.0.1:" + server.address().port;

  return {
    base,
    /* Raw client so paths go out verbatim — fetch() would normalise away the
       traversal attempts we want to test. */
    request(path, opts) {
      const settings = opts || {};
      return new Promise((resolve, reject) => {
        const req = http.request(
          {
            host: "127.0.0.1",
            port: server.address().port,
            method: settings.method || "GET",
            path,
            headers: settings.headers || {},
          },
          (res) => {
            const chunks = [];
            res.on("data", (chunk) => chunks.push(chunk));
            res.on("end", () =>
              resolve({
                status: res.statusCode,
                headers: res.headers,
                body: Buffer.concat(chunks).toString("utf8"),
              })
            );
          }
        );
        req.on("error", reject);
        if (settings.body) req.write(settings.body);
        req.end();
      });
    },
  };
}

function form(fields) {
  return new URLSearchParams(fields).toString();
}

const FORM_HEADERS = { "content-type": "application/x-www-form-urlencoded" };
const BROWSER = { accept: "text/html,application/xhtml+xml" };

async function signIn(server) {
  const res = await server.request("/login", {
    method: "POST",
    headers: FORM_HEADERS,
    body: form({ password: FIXTURE_PASSWORD }),
  });
  assert.equal(res.status, 303);
  const cookie = String(res.headers["set-cookie"][0]).split(";")[0];
  return { cookie };
}

describe("locked out without a session", () => {
  it("bounces a browser navigation to the login page", async () => {
    const server = await start();
    const res = await server.request("/", { headers: BROWSER });
    assert.equal(res.status, 302);
    assert.equal(res.headers.location, "/login?next=%2F");
    assert.doesNotMatch(res.body, /hub-panel/);
  });

  it("401s the finance data and leaks none of it", async () => {
    const server = await start();
    const res = await server.request("/data/finance.json");
    assert.equal(res.status, 401);
    assert.doesNotMatch(res.body, /accounts|balance_ils/);
  });

  it("401s every other hub asset", async () => {
    const server = await start();
    for (const path of [
      "/index.html",
      "/hub.css",
      "/finance.js",
      "/ops/index.html",
      "/ops/status.json",
      "/img/meitav/pie_now.png",
      "/img/finance/shay-0831/p1.png",
      "/img/finance/shay-0831/p8.png",
      "/docs/shay-rikuz-2026-08-31.pdf",
    ]) {
      const res = await server.request(path);
      assert.equal(res.status, 401, path + " should be refused");
    }
  });

  it("refuses HEAD as well as GET", async () => {
    const server = await start();
    const res = await server.request("/data/finance.json", { method: "HEAD" });
    assert.equal(res.status, 401);
  });

  it("405s writes to gated paths", async () => {
    const server = await start();
    const res = await server.request("/data/finance.json", { method: "PUT" });
    assert.equal(res.status, 405);
  });

  it("serves the login page without ever echoing the password", async () => {
    const server = await start();
    const res = await server.request("/login", { headers: BROWSER });
    assert.equal(res.status, 200);
    assert.match(res.body, /name="password"/);
    assert.ok(!res.body.includes(FIXTURE_PASSWORD));
  });
});

describe("signing in", () => {
  it("rejects the wrong password without setting a cookie", async () => {
    const server = await start();
    const res = await server.request("/login", {
      method: "POST",
      headers: FORM_HEADERS,
      body: form({ password: "not-it" }),
    });
    assert.equal(res.status, 401);
    assert.equal(res.headers["set-cookie"], undefined);
    assert.match(res.body, /Wrong password/);
  });

  it("rejects an empty password", async () => {
    const server = await start();
    const res = await server.request("/login", { method: "POST", headers: FORM_HEADERS, body: form({ password: "" }) });
    assert.equal(res.status, 401);
    assert.equal(res.headers["set-cookie"], undefined);
  });

  it("issues a hardened __session cookie for the right password", async () => {
    const server = await start();
    const res = await server.request("/login", {
      method: "POST",
      headers: FORM_HEADERS,
      body: form({ password: FIXTURE_PASSWORD }),
    });
    assert.equal(res.status, 303);
    const cookie = String(res.headers["set-cookie"][0]);
    // Hosting strips every cookie but __session, so the name is load-bearing.
    assert.match(cookie, /^__session=/);
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /Secure/);
    assert.match(cookie, /SameSite=Lax/);
    assert.match(cookie, /Path=\//);
    assert.ok(!cookie.includes(FIXTURE_PASSWORD));
  });

  /* Hosting deletes Set-Cookie from any response whose Cache-Control does not
     contain `private`. Without this the login silently never sets a session on
     the deployed site while working fine on localhost. */
  it("marks every cookie-setting response private so Hosting forwards the cookie", async () => {
    const server = await start();
    const login = await server.request("/login", {
      method: "POST",
      headers: FORM_HEADERS,
      body: form({ password: FIXTURE_PASSWORD }),
    });
    assert.ok(login.headers["set-cookie"]);
    assert.match(login.headers["cache-control"], /private/);

    const logout = await server.request("/logout", { method: "POST" });
    assert.ok(logout.headers["set-cookie"]);
    assert.match(logout.headers["cache-control"], /private/);
  });

  it("returns to the page that was asked for", async () => {
    const server = await start();
    const res = await server.request("/login", {
      method: "POST",
      headers: FORM_HEADERS,
      body: form({ password: FIXTURE_PASSWORD, next: "/index.html#finance" }),
    });
    assert.equal(res.headers.location, "/index.html#finance");
  });

  it("will not redirect off-site after login", async () => {
    const server = await start();
    for (const next of ["https://evil.example/", "//evil.example/", "/\\evil.example"]) {
      const res = await server.request("/login", {
        method: "POST",
        headers: FORM_HEADERS,
        body: form({ password: FIXTURE_PASSWORD, next }),
      });
      assert.equal(res.headers.location, "/", "should not honour " + next);
    }
  });

  it("throttles repeated failures", async () => {
    const server = await start();
    let last;
    for (let attempt = 0; attempt < 9; attempt += 1) {
      last = await server.request("/login", { method: "POST", headers: FORM_HEADERS, body: form({ password: "wrong" }) });
    }
    assert.equal(last.status, 429);
    assert.ok(last.headers["retry-after"]);
  });
});

describe("with a valid session", () => {
  it("serves the hub and the finance data", async () => {
    const server = await start();
    const { cookie } = await signIn(server);

    const hub = await server.request("/", { headers: { cookie } });
    assert.equal(hub.status, 200);
    assert.match(hub.body, /hub-panel/);

    const finance = await server.request("/data/finance.json", { headers: { cookie } });
    assert.equal(finance.status, 200);
    assert.ok(Array.isArray(JSON.parse(finance.body).account_table.groups));

    const page = await server.request("/img/finance/shay-0831/p1.png", { headers: { cookie } });
    assert.equal(page.status, 200);
    assert.equal(page.headers["content-type"], "image/png");

    const pdf = await server.request("/docs/shay-rikuz-2026-08-31.pdf", { headers: { cookie } });
    assert.equal(pdf.status, 200);
    assert.equal(pdf.headers["content-type"], "application/pdf");

    const ops = await server.request("/ops/index.html", { headers: { cookie } });
    assert.equal(ops.status, 200);
  });

  it("keeps shared caches out of the response", async () => {
    const server = await start();
    const { cookie } = await signIn(server);
    const res = await server.request("/data/finance.json", { headers: { cookie } });
    assert.match(res.headers["cache-control"], /private/);
    assert.match(res.headers["cache-control"], /must-revalidate/);
    assert.equal(res.headers.vary, "Cookie");
    assert.match(res.headers["x-robots-tag"], /noindex/);
  });

  it("answers 304 when the browser revalidates", async () => {
    const server = await start();
    const { cookie } = await signIn(server);
    const first = await server.request("/hub.css", { headers: { cookie } });
    const again = await server.request("/hub.css", { headers: { cookie, "if-none-match": first.headers.etag } });
    assert.equal(again.status, 304);
    assert.equal(again.body, "");
  });

  it("sends a signed-in visitor on from the login page", async () => {
    const server = await start();
    const { cookie } = await signIn(server);
    const res = await server.request("/login", { headers: Object.assign({ cookie }, BROWSER) });
    assert.equal(res.status, 302);
    assert.equal(res.headers.location, "/");
  });

  it("clears the cookie on logout", async () => {
    const server = await start();
    const { cookie } = await signIn(server);
    const res = await server.request("/logout", { method: "POST", headers: { cookie } });
    assert.equal(res.status, 303);
    assert.match(String(res.headers["set-cookie"][0]), /^__session=;/);
    assert.match(String(res.headers["set-cookie"][0]), /Max-Age=0/);
  });

  it("404s a missing file instead of falling through to the hub", async () => {
    const server = await start();
    const { cookie } = await signIn(server);
    const res = await server.request("/nope.json", { headers: { cookie } });
    assert.equal(res.status, 404);
  });
});

describe("cookies that should not work", () => {
  const cases = {
    "made up": "__session=hello",
    "wrong shape": "__session=v1.999.abc",
    "unknown version": "__session=v9.99999999999.abcdefgh.signature",
    "tampered signature": null,
    "tampered expiry": null,
  };

  it("rejects forged and tampered cookies", async () => {
    const server = await start();
    const { cookie } = await signIn(server);
    const [, token] = cookie.split("=");
    const parts = token.split(".");

    cases["tampered signature"] = "__session=" + [parts[0], parts[1], parts[2], "AAAA" + parts[3].slice(4)].join(".");
    cases["tampered expiry"] = "__session=" + [parts[0], String(Number(parts[1]) + 86400), parts[2], parts[3]].join(".");

    for (const [name, value] of Object.entries(cases)) {
      const res = await server.request("/data/finance.json", { headers: { cookie: value } });
      assert.equal(res.status, 401, "a " + name + " cookie must not unlock the hub");
    }
  });

  it("rejects an expired cookie", async () => {
    const server = await start();
    const expired = mintToken(FIXTURE_PASSWORD, Date.now() - 1000);
    const res = await server.request("/data/finance.json", { headers: { cookie: "__session=" + expired } });
    assert.equal(res.status, 401);
  });

  it("rejects a cookie minted under the previous password", async () => {
    const server = await start();
    const stale = mintToken("the-password-we-rotated-away-from", Date.now() + 60000);
    const res = await server.request("/data/finance.json", { headers: { cookie: "__session=" + stale } });
    assert.equal(res.status, 401);
  });

  it("stops honouring a session once it lapses", async () => {
    let clock = Date.now();
    const server = await start({ sessionTtlMs: 60000, now: () => clock });
    const { cookie } = await signIn(server);

    assert.equal((await server.request("/hub.css", { headers: { cookie } })).status, 200);
    clock += 61000;
    assert.equal((await server.request("/hub.css", { headers: { cookie } })).status, 401);
  });
});

describe("path handling", () => {
  it("cannot be walked out of the gated directory", async () => {
    const server = await start();
    const { cookie } = await signIn(server);
    const escapes = [
      "/../gate.js",
      "/../../firebase.json",
      "/..%2fgate.js",
      "/%2e%2e/gate.js",
      "/private/../gate.js",
      "/./../index.js",
    ];
    for (const path of escapes) {
      const res = await server.request(path, { headers: { cookie } });
      assert.notEqual(res.status, 200, path + " must not resolve");
      assert.ok(!res.body.includes("createGate"), path + " must not return gate source");
    }
  });

  it("maps the site root to the hub page", async () => {
    const server = await start();
    const { cookie } = await signIn(server);
    const root = await server.request("/", { headers: { cookie } });
    const explicit = await server.request("/index.html", { headers: { cookie } });
    assert.equal(root.status, 200);
    assert.equal(root.body, explicit.body);
  });
});

describe("when the secret is missing", () => {
  it("serves nothing at all", async () => {
    const server = await start({ password: "" });
    for (const path of ["/", "/index.html", "/data/finance.json", "/login"]) {
      const res = await server.request(path, { headers: BROWSER });
      assert.equal(res.status, 503, path + " should be unavailable");
    }
  });

  it("reports itself unconfigured on /healthz", async () => {
    const server = await start({ password: "" });
    const res = await server.request("/healthz");
    assert.equal(res.status, 503);
    assert.deepEqual(JSON.parse(res.body), { ok: false, gate: "unconfigured" });
  });
});

/* In production the functions runtime wraps the gate in Express and runs the
   body parsers first, so the request stream is already drained by the time the
   gate sees it and the fields arrive on req.body / req.rawBody instead. Faked
   here rather than pulling in express, which is only a transitive dependency. */
describe("under the functions runtime's body parsing", () => {
  async function startParsed() {
    const gate = createGate({ password: FIXTURE_PASSWORD });
    const server = http.createServer((req, res) => {
      const chunks = [];
      req.on("data", (chunk) => chunks.push(chunk));
      req.on("end", () => {
        req.rawBody = Buffer.concat(chunks);
        const type = String(req.headers["content-type"] || "");
        if (type.startsWith("application/x-www-form-urlencoded")) {
          req.body = Object.fromEntries(new URLSearchParams(req.rawBody.toString("utf8")));
        } else if (type.startsWith("application/json")) {
          req.body = req.rawBody.length ? JSON.parse(req.rawBody.toString("utf8")) : {};
        } else {
          req.body = {};
        }
        gate(req, res);
      });
    });
    servers.push(server);
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    return "http://127.0.0.1:" + server.address().port;
  }

  it("still reads the login form off a drained request", async () => {
    const base = await startParsed();
    const wrong = await fetch(base + "/login", {
      method: "POST",
      redirect: "manual",
      headers: FORM_HEADERS,
      body: form({ password: "nope" }),
    });
    assert.equal(wrong.status, 401);

    const right = await fetch(base + "/login", {
      method: "POST",
      redirect: "manual",
      headers: FORM_HEADERS,
      body: form({ password: FIXTURE_PASSWORD }),
    });
    assert.equal(right.status, 303);
    const cookie = String(right.headers.get("set-cookie")).split(";")[0];
    assert.match(cookie, /^__session=/);

    assert.equal((await fetch(base + "/data/finance.json")).status, 401);
    assert.equal((await fetch(base + "/data/finance.json", { headers: { cookie } })).status, 200);
  });

  it("does not mistake a body-less POST for a submitted password", async () => {
    const base = await startParsed();
    const res = await fetch(base + "/login", { method: "POST", redirect: "manual" });
    assert.equal(res.status, 401);
    assert.equal(res.headers.get("set-cookie"), null);
  });
});

describe("/healthz", () => {
  it("is public and says nothing useful to an attacker", async () => {
    const server = await start();
    const res = await server.request("/healthz");
    assert.equal(res.status, 200);
    assert.deepEqual(JSON.parse(res.body), { ok: true, gate: "armed" });
    assert.ok(!res.body.includes(FIXTURE_PASSWORD));
  });
});
