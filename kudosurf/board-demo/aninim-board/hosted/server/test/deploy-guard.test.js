/* Deploy guard: the build reports its commit, and the guard refuses stale or foreign checkouts. */
"use strict";
const assert = require("node:assert/strict");
const { execFileSync, spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { describe, it } = require("node:test");
const { readDeployInfo } = require("../board/api");

const GUARD = path.resolve(__dirname, "..", "..", "..", "scripts", "deploy-guard.cjs");

function repo(origin) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "guard-"));
  const g = (...a) => execFileSync("git", ["-C", d, ...a], { stdio: "ignore" });
  g("init", "-q"); g("config", "user.email", "t@t"); g("config", "user.name", "t");
  fs.mkdirSync(path.join(d, "scripts")); fs.mkdirSync(path.join(d, "hosted", "server"), { recursive: true });
  fs.copyFileSync(GUARD, path.join(d, "scripts", "deploy-guard.cjs"));
  g("add", "."); g("commit", "-qm", "x");
  g("remote", "add", "origin", origin);
  return d;
}
const run = (d, env) => spawnSync("node", [path.join(d, "scripts", "deploy-guard.cjs"), "--write"],
  { encoding: "utf8", env: Object.assign({}, process.env, { DEPLOY_GUARD_LIVE: "http://127.0.0.1:9/none", BOARD_BOT_TOKEN: "", BOARD_BOT_TOKEN_FILE: "/nonexistent" }, env) });

describe("deploy guard", () => {
  it("refuses a checkout of another repo (the stale [host redacted]-extras case)", () => {
    const r = run(repo("https://github.com/aninim/[host redacted]-extras.git"), { DEPLOY_GUARD_BOOTSTRAP: "1" });
    assert.equal(r.status, 1); assert.match(r.stderr, /not aninim\/board/);
  });
  it("refuses when it cannot prove the checkout is current", () => {
    const r = run(repo("https://github.com/aninim/board.git"), {});
    assert.equal(r.status, 1); assert.match(r.stderr, /cannot prove/);
  });
  it("refuses uncommitted tracked changes", () => {
    const d = repo("https://github.com/aninim/board.git");
    fs.appendFileSync(path.join(d, "scripts", "deploy-guard.cjs"), "\n");
    const r = run(d, { DEPLOY_GUARD_BOOTSTRAP: "1" });
    assert.equal(r.status, 1); assert.match(r.stderr, /uncommitted/);
  });
  it("bootstrap writes deploy-info", () => {
    const d = repo("https://github.com/aninim/board.git");
    const r = run(d, { DEPLOY_GUARD_BOOTSTRAP: "1" });
    assert.equal(r.status, 0, r.stderr);
    const info = JSON.parse(fs.readFileSync(path.join(d, "hosted", "server", "deploy-info.json"), "utf8"));
    assert.match(info.commit, /^[0-9a-f]{40}$/);
  });
  it("the build reports its commit (or null before the first guarded deploy)", () => {
    const info = readDeployInfo();
    assert.ok(info.commit === null || /^[0-9a-f]{40}$/.test(info.commit));
  });
});
