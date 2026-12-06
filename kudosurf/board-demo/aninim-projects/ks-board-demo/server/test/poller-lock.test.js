"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { describe, it } = require("node:test");

const LOCK_SH = path.join(__dirname, "../../scripts/poller-lock.sh");

function bash(script) {
  return spawnSync("bash", ["-c", script], { encoding: "utf8" });
}

describe("poller pid lock helpers", () => {
  it("refuses a second acquire while lock pid is alive", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ks-poller-lock-"));
    const lock = path.join(dir, "poller.pid");
    const script = `
      set -euo pipefail
      source "${LOCK_SH}"
      acquire_poller_lock "${lock}"
      # Lock now holds this shell's pid; nested acquire must refuse.
      if acquire_poller_lock "${lock}"; then
        echo "unexpected success" >&2
        exit 9
      else
        ec=$?
        [[ "$ec" -eq 2 ]] || exit 8
      fi
      echo ok
    `;
    const res = bash(script);
    assert.equal(res.status, 0, res.stderr);
    assert.match(res.stdout, /ok/);
    const mode = (fs.statSync(lock).mode & 0o777).toString(8);
    assert.equal(mode, "600");
  });

  it("replaces a stale lock when pid is dead", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ks-poller-lock-"));
    const lock = path.join(dir, "poller.pid");
    fs.writeFileSync(lock, "1\n", { mode: 0o600 }); // PID 1 may be alive on Linux — use unlikely dead pid
    // Pick a pid that is almost certainly dead.
    fs.writeFileSync(lock, "999999\n", { mode: 0o600 });
    const script = `
      set -euo pipefail
      source "${LOCK_SH}"
      acquire_poller_lock "${lock}"
      echo acquired
      cat "${lock}"
    `;
    const res = bash(script);
    assert.equal(res.status, 0, res.stderr);
    assert.match(res.stdout, /acquired/);
    const pid = fs.readFileSync(lock, "utf8").trim();
    assert.notEqual(pid, "999999");
    assert.match(pid, /^\d+$/);
  });

  it("require_secret_mode_0600 refuses other modes without printing file contents", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ks-poller-mode-"));
    const secret = path.join(dir, "secret.env");
    fs.writeFileSync(secret, "TOKEN=should-not-appear-in-output\n", { mode: 0o644 });
    const script = `
      set -euo pipefail
      source "${LOCK_SH}"
      require_secret_mode_0600 "${secret}" "test secret" || ec=$?
      echo exit:$ec
    `;
    const res = bash(script);
    assert.equal(res.status, 0, res.stderr);
    assert.match(res.stdout, /exit:1/);
    assert.match(res.stderr, /want 0600/);
    assert.doesNotMatch(res.stdout + res.stderr, /should-not-appear/);
  });
});
