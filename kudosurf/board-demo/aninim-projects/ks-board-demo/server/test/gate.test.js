"use strict";

const assert = require("node:assert/strict");
const http = require("node:http");
const { after, describe, it } = require("node:test");

const { createGate } = require("../gate");
const { createBoardApi } = require("../api/board");

const FIXTURE_PASSWORD = "fixture-password-not-the-real-one";
const servers = [];

after(() => {
  for (const server of servers) server.close();
});

async function start(options) {
  const gate = createGate(
    Object.assign(
      {
        password: FIXTURE_PASSWORD,
        secureCookies: false,
        api: createBoardApi(),
      },
      options || {}
    )
  );
  const server = http.createServer(gate);
  servers.push(server);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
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

describe("demo gate", () => {
  it("redirects browsers without a session to login", async () => {
    const server = await start();
    const res = await server.request("/", { headers: BROWSER });
    assert.equal(res.status, 302);
    assert.equal(res.headers.location, "/login?next=%2F");
  });

  it("healthz reports armed when password is set", async () => {
    const server = await start();
    const res = await server.request("/healthz");
    assert.equal(res.status, 200);
    assert.deepEqual(JSON.parse(res.body), { ok: true, gate: "armed" });
  });

  it("serves the hub after login", async () => {
    const server = await start();
    const { cookie } = await signIn(server);
    const res = await server.request("/", { headers: { cookie, ...BROWSER } });
    assert.equal(res.status, 200);
    assert.match(res.body, /board-root/);
    assert.match(res.body, /Kudo Surf/);
    assert.match(res.body, /demo board/i);
  });

  it("rejects wrong password", async () => {
    const server = await start();
    const res = await server.request("/login", {
      method: "POST",
      headers: { ...FORM_HEADERS, ...BROWSER },
      body: form({ password: "wrong" }),
    });
    assert.equal(res.status, 401);
    assert.match(res.body, /Wrong password/);
  });
});
