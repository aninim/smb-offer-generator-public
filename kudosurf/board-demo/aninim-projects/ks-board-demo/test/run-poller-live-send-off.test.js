"use strict";

/**
 * Exercises the REAL scripts/run-poller-live.sh via KS_BOARD_POLLER_LOAD_ONLY=1
 * (parse + validate + send-flag decision, then exit — no lock, no npm).
 * Confirms the strict allowlist parser never sources/evals the env file, so
 * injection lines cannot enable send or abort under set -e.
 * Does not print secret values.
 */

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { describe, it } = require("node:test");

const ROOT = path.resolve(__dirname, "..");
const SCRIPT = path.join(ROOT, "scripts/run-poller-live.sh");

function writeDummySa(dir) {
  const saPath = path.join(dir, "sa.json");
  fs.writeFileSync(saPath, '{"project_id":"ks-board-demo"}\n', { mode: 0o600 });
  return saPath;
}

function writeEnv(dir, body) {
  const envFile = path.join(dir, "cloud.env");
  fs.writeFileSync(envFile, body.endsWith("\n") ? body : body + "\n", {
    mode: 0o600,
  });
  return envFile;
}

/** Clean env pointing at temp secrets; never touches live poller lock/log. */
function harnessEnv(dir, overrides = {}) {
  const env = { ...process.env };
  delete env.KS_REPLY_SEND;
  delete env.KS_REPLY_SEND_OPERATOR;
  env.CHATWOOT_CLOUD_ENV = path.join(dir, "cloud.env");
  env.GOOGLE_APPLICATION_CREDENTIALS = path.join(dir, "sa.json");
  env.KS_BOARD_POLLER_STATE_DIR = dir;
  env.KS_BOARD_POLLER_LOG = path.join(dir, "poller.log");
  env.KS_BOARD_POLLER_LOCK = path.join(dir, "poller.pid");
  env.KS_BOARD_POLLER_LOAD_ONLY = "1";
  env.FIREBASE_PROJECT = "ks-board-demo";
  env.GCLOUD_PROJECT = "ks-board-demo";
  env.GOOGLE_CLOUD_PROJECT = "ks-board-demo";
  delete env.CLOUDSDK_CORE_PROJECT;
  return { ...env, ...overrides };
}

function runScript(dir, args = [], envOverrides = {}) {
  return spawnSync("bash", [SCRIPT, ...args], {
    encoding: "utf8",
    env: harnessEnv(dir, envOverrides),
  });
}

function baseEnvBody(extraLines = []) {
  return [
    "CHATWOOT_API_TOKEN=dummy-not-real",
    "CHATWOOT_ACCOUNT_ID=197369",
    "CHATWOOT_BASE_URL=https://app.chatwoot.com",
    ...extraLines,
    "",
  ].join("\n");
}

describe("run-poller-live send default-off (real script)", () => {
  it("script source has no source/eval of the env file", () => {
    const sh = fs.readFileSync(SCRIPT, "utf8");
    assert.match(sh, /CALLER_KS_REPLY_SEND_OPERATOR/);
    assert.match(sh, /readonly CALLER_KS_REPLY_SEND_OPERATOR/);
    assert.match(
      sh,
      /CHATWOOT_API_TOKEN\|CHATWOOT_ACCOUNT_ID\|CHATWOOT_BASE_URL\|CHATWOOT_POLL_MS/
    );
    assert.doesNotMatch(sh, /source "\$CHATWOOT_ENV"/);
    assert.doesNotMatch(sh, /eval "\$\(/);
    assert.ok(
      sh.indexOf("CALLER_KS_REPLY_SEND_OPERATOR=") <
        sh.indexOf("load_allowlisted_chatwoot_env")
    );
  });

  it("$(touch ...) in env file does not execute; token set; send off", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ks-poller-touch-"));
    writeDummySa(dir);
    const marker = path.join(dir, "pwned-touch");
    writeEnv(
      dir,
      baseEnvBody([
        "$(touch " + marker + ")",
        "CHATWOOT_POLL_MS=$(touch " + marker + ")",
        "KS_REPLY_SEND=1",
      ])
    );

    const out = runScript(dir);
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /token=set/);
    assert.match(out.stdout, /send=off/);
    assert.match(out.stdout, /operator=off/);
    assert.match(out.stdout, /account=197369/);
    assert.match(out.stdout, /project=ks-board-demo/);
    assert.equal(fs.existsSync(marker), false);
  });

  it("backtick touch in env file does not execute; send stays off", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ks-poller-bt-"));
    writeDummySa(dir);
    const marker = path.join(dir, "pwned-backtick");
    writeEnv(
      dir,
      baseEnvBody([
        "`touch " + marker + "`",
        "KS_REPLY_SEND=1",
        "KS_REPLY_SEND_OPERATOR=1",
      ])
    );

    const out = runScript(dir);
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /token=set/);
    assert.match(out.stdout, /send=off/);
    assert.equal(fs.existsSync(marker), false);
  });

  it("echo CALLER_KS_REPLY_SEND_OPERATOR=1 / echo KS_REPLY_SEND=1 do not enable send", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ks-poller-echo-"));
    writeDummySa(dir);
    writeEnv(
      dir,
      baseEnvBody([
        "echo CALLER_KS_REPLY_SEND_OPERATOR=1",
        "echo KS_REPLY_SEND=1",
        "KS_REPLY_SEND=1",
        "KS_REPLY_SEND_OPERATOR=1",
        "CALLER_KS_REPLY_SEND_OPERATOR=1",
      ])
    );

    const out = runScript(dir);
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /token=set/);
    assert.match(out.stdout, /send=off/);
    assert.match(out.stdout, /operator=off/);
  });

  it("failing command under set -e does not abort; token still exported", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ks-poller-false-"));
    writeDummySa(dir);
    writeEnv(
      dir,
      baseEnvBody(["false", "not-a-command-xyz", "KS_REPLY_SEND=1"])
    );

    const out = runScript(dir);
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /token=set/);
    assert.match(out.stdout, /send=off/);
  });

  it("sending stays off regardless of file content (flags, quotes, injection)", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ks-poller-both-"));
    writeDummySa(dir);
    writeEnv(
      dir,
      [
        "CHATWOOT_API_TOKEN=dummy-not-real",
        "KS_REPLY_SEND=1",
        "KS_REPLY_SEND_OPERATOR=1",
        'KS_REPLY_SEND="1"',
        "KS_REPLY_SEND_OPERATOR='1'",
        "export KS_REPLY_SEND=1",
        "CHATWOOT_ACCOUNT_ID=197369",
        "CHATWOOT_BASE_URL=https://app.chatwoot.com",
        "$(echo KS_REPLY_SEND=1)",
        "false",
        "",
      ].join("\n")
    );

    const out = runScript(dir);
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /token=set/);
    assert.match(out.stdout, /send=off/);
    assert.match(out.stdout, /operator=off/);
  });

  it("inherited KS_REPLY_QUEUED_MAX_AGE_MS is not passed through; env-file line ignored", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ks-poller-age-"));
    writeDummySa(dir);
    writeEnv(dir, baseEnvBody(["KS_REPLY_QUEUED_MAX_AGE_MS=1"]));

    const inherited = runScript(dir, [], {
      KS_REPLY_QUEUED_MAX_AGE_MS: "1",
    });
    assert.equal(inherited.status, 0, inherited.stderr);
    assert.match(inherited.stdout, /token=set/);
    assert.match(inherited.stdout, /queued_max_age=default/);
    assert.doesNotMatch(inherited.stdout, /queued_max_age=1/);

    const fromFile = runScript(dir);
    assert.equal(fromFile.status, 0, fromFile.stderr);
    assert.match(fromFile.stdout, /queued_max_age=default/);
  });

  it("--queued-max-age-ms=N accepted only for 1..600000; invalid values rejected", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ks-poller-age-flag-"));
    writeDummySa(dir);
    writeEnv(dir, baseEnvBody());

    const okMax = runScript(dir, ["--queued-max-age-ms=600000"]);
    assert.equal(okMax.status, 0, okMax.stderr);
    assert.match(okMax.stdout, /queued_max_age=600000/);

    const okMin = runScript(dir, ["--queued-max-age-ms=1"]);
    assert.equal(okMin.status, 0, okMin.stderr);
    assert.match(okMin.stdout, /queued_max_age=1/);

    const zero = runScript(dir, ["--queued-max-age-ms=0"]);
    assert.notEqual(zero.status, 0);
    assert.match(zero.stderr, /queued-max-age-ms/);

    const over = runScript(dir, ["--queued-max-age-ms=600001"]);
    assert.notEqual(over.status, 0);
    assert.match(over.stderr, /queued-max-age-ms/);

    const huge = runScript(dir, ["--queued-max-age-ms=9999999999999"]);
    assert.notEqual(huge.status, 0);
    assert.match(huge.stderr, /queued-max-age-ms/);
    assert.doesNotMatch(huge.stdout, /queued_max_age=999/);

    const bad = runScript(dir, ["--queued-max-age-ms=nope"]);
    assert.notEqual(bad.status, 0);
    assert.match(bad.stderr, /queued-max-age-ms/);
  });

  it("space form --queued-max-age-ms N is rejected; unknown args die", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ks-poller-age-space-"));
    writeDummySa(dir);
    writeEnv(dir, baseEnvBody());

    const space = runScript(dir, ["--queued-max-age-ms", "600000"]);
    assert.notEqual(space.status, 0);
    assert.match(space.stderr, /queued-max-age-ms/);
    assert.match(space.stderr, /--queued-max-age-ms=N|equals/);
    assert.doesNotMatch(space.stdout, /queued_max_age=600000/);

    const nope = runScript(dir, ["--nope"]);
    assert.notEqual(nope.status, 0);
    assert.match(nope.stderr, /--nope/);

    const truncated = runScript(dir, ["--queued-max-age"]);
    assert.notEqual(truncated.status, 0);
    assert.match(truncated.stderr, /--queued-max-age/);
  });

  it("--enable-send turns send on; caller KS_REPLY_SEND_OPERATOR=1 turns send on; allowlisted vars load", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ks-poller-on-"));
    writeDummySa(dir);
    writeEnv(
      dir,
      [
        "CHATWOOT_API_TOKEN=dummy-not-real",
        "CHATWOOT_ACCOUNT_ID=197369",
        "CHATWOOT_BASE_URL=https://app.chatwoot.com",
        "CHATWOOT_POLL_MS=30000",
        "KS_REPLY_SEND=1",
        "",
      ].join("\n")
    );

    const off = runScript(dir);
    assert.equal(off.status, 0, off.stderr);
    assert.match(off.stdout, /token=set/);
    assert.match(off.stdout, /send=off/);
    assert.match(off.stdout, /account=197369/);

    const onFlag = runScript(dir, ["--enable-send"]);
    assert.equal(onFlag.status, 0, onFlag.stderr);
    assert.match(onFlag.stdout, /token=set/);
    assert.match(onFlag.stdout, /send=on/);
    assert.match(onFlag.stdout, /operator=off/);

    const onOp = runScript(dir, [], { KS_REPLY_SEND_OPERATOR: "1" });
    assert.equal(onOp.status, 0, onOp.stderr);
    assert.match(onOp.stdout, /token=set/);
    assert.match(onOp.stdout, /send=on/);
    assert.match(onOp.stdout, /operator=on/);
  });

  it("CRLF env file (\r\n) loads; account pin accepted; send off", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ks-poller-crlf-"));
    writeDummySa(dir);
    const body = [
      "CHATWOOT_API_TOKEN=dummy-not-real",
      "CHATWOOT_ACCOUNT_ID=197369",
      "CHATWOOT_BASE_URL=https://app.chatwoot.com",
      "",
    ].join("\r\n");
    writeEnv(dir, body);

    const out = runScript(dir);
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /token=set/);
    assert.match(out.stdout, /send=off/);
    assert.match(out.stdout, /account=197369/);
    assert.doesNotMatch(out.stderr, /refusing to start/);
  });

  it("spaces around = (KEY = v / KEY= v / KEY =v / KEY=v ) load and pin", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ks-poller-spaces-"));
    writeDummySa(dir);
    writeEnv(
      dir,
      [
        "CHATWOOT_API_TOKEN = dummy-not-real",
        "CHATWOOT_ACCOUNT_ID = 197369",
        "CHATWOOT_BASE_URL=https://app.chatwoot.com",
        "",
      ].join("\n")
    );

    const around = runScript(dir);
    assert.equal(around.status, 0, around.stderr);
    assert.match(around.stdout, /token=set/);
    assert.match(around.stdout, /send=off/);
    assert.match(around.stdout, /account=197369/);
    assert.doesNotMatch(around.stderr, /refusing to start/);

    writeEnv(
      dir,
      [
        "CHATWOOT_API_TOKEN=dummy-not-real",
        "CHATWOOT_ACCOUNT_ID= 197369",
        "CHATWOOT_BASE_URL=https://app.chatwoot.com",
        "",
      ].join("\n")
    );
    const afterEq = runScript(dir);
    assert.equal(afterEq.status, 0, afterEq.stderr);
    assert.match(afterEq.stdout, /token=set/);
    assert.match(afterEq.stdout, /send=off/);
    assert.doesNotMatch(afterEq.stderr, /refusing to start/);

    writeEnv(
      dir,
      [
        "CHATWOOT_API_TOKEN=dummy-not-real",
        "CHATWOOT_ACCOUNT_ID =197369",
        "CHATWOOT_BASE_URL=https://app.chatwoot.com",
        "",
      ].join("\n")
    );
    const beforeEq = runScript(dir);
    assert.equal(beforeEq.status, 0, beforeEq.stderr);
    assert.match(beforeEq.stdout, /token=set/);
    assert.match(beforeEq.stdout, /send=off/);
    assert.doesNotMatch(beforeEq.stderr, /refusing to start/);

    writeEnv(
      dir,
      [
        "CHATWOOT_API_TOKEN=dummy-not-real",
        "CHATWOOT_ACCOUNT_ID=197369 ",
        "CHATWOOT_BASE_URL=https://app.chatwoot.com",
        "",
      ].join("\n")
    );
    const trailing = runScript(dir);
    assert.equal(trailing.status, 0, trailing.stderr);
    assert.match(trailing.stdout, /token=set/);
    assert.match(trailing.stdout, /send=off/);
    assert.doesNotMatch(trailing.stderr, /refusing to start/);
  });
});
