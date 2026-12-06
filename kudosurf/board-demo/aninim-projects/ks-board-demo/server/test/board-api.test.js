"use strict";

const assert = require("node:assert/strict");
const http = require("node:http");
const { after, describe, it } = require("node:test");

const { createGate } = require("../gate");
const { createBoardApi, EMPTY_COLUMNS } = require("../api/board");

const FIXTURE_PASSWORD = "fixture-password-not-the-real-one";
const servers = [];

after(() => {
  for (const server of servers) server.close();
});

async function start() {
  const gate = createGate({
    password: FIXTURE_PASSWORD,
    secureCookies: false,
    api: createBoardApi(),
  });
  const server = http.createServer(gate);
  servers.push(server);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

  async function request(path, opts) {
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
  }

  const login = await request("/login", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ password: FIXTURE_PASSWORD }).toString(),
  });
  assert.equal(login.status, 303);
  const cookie = String(login.headers["set-cookie"][0]).split(";")[0];
  return { request, cookie };
}

describe("empty board API", () => {
  it("401s /api/board without a session", async () => {
    const { request } = await start();
    const res = await request("/api/board");
    assert.equal(res.status, 401);
    assert.equal(JSON.parse(res.body).error, "unauthenticated");
  });

  it("returns an empty board with demo columns", async () => {
    const { request, cookie } = await start();
    const res = await request("/api/board", { headers: { cookie } });
    assert.equal(res.status, 200);
    const board = JSON.parse(res.body);
    assert.deepEqual(
      board.columns.map((c) => c.id),
      EMPTY_COLUMNS.map((c) => c.id)
    );
    assert.deepEqual(board.cards, []);
    assert.equal(board.source.store, "memory");
    assert.equal(board.source.schema, "ks-ticket-v1");
  });

  it("serves board.js that fetches /api/board", async () => {
    const { request, cookie } = await start();
    const res = await request("/board/board.js", { headers: { cookie } });
    assert.equal(res.status, 200);
    assert.match(res.body, /\/api\/board/);
    assert.match(res.body, /No cards yet/);
  });
});
