"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { describe, it } = require("node:test");

const ROOT = path.resolve(__dirname, "..");

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), "utf8");
}

function walkTextFiles(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === "node_modules" || ent.name === ".git") continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkTextFiles(full, out);
    else if (/\.(json|js|html|css|md|rules|sh|txt|rc)$/i.test(ent.name) || ent.name === ".firebaserc" || ent.name === "firebase.json") {
      out.push(full);
    }
  }
  return out;
}

describe("demo isolation from production Firebase", () => {
  it("stub config uses project ks-board-demo only", () => {
    const rc = JSON.parse(read(".firebaserc"));
    assert.equal(rc.projects.default, "ks-board-demo");
    assert.ok(rc.targets["ks-board-demo"]);
    assert.deepEqual(rc.targets["ks-board-demo"].hosting.demo, ["ks-board-demo"]);
    assert.equal(rc.projects.[host redacted], undefined);
    assert.equal(rc.targets.[host redacted], undefined);
  });

  it("firebase.json is Spark-safe static hosting (no Functions)", () => {
    const cfg = JSON.parse(read("firebase.json"));
    const text = JSON.stringify(cfg);
    assert.doesNotMatch(text, /[host redacted]/);
    assert.doesNotMatch(text, /[host redacted]-dashboard/);
    assert.equal(cfg.hosting[0].target, "demo");
    assert.equal(cfg.functions, undefined);
    assert.ok(Array.isArray(cfg.hosting[0].rewrites));
    assert.equal(cfg.hosting[0].rewrites[0].destination, "/index.html");
    assert.equal(cfg.hosting[0].rewrites[0].function, undefined);
    assert.doesNotMatch(text, /demogate/);
  });

  it("tree does not mention project [host redacted] or site [host redacted]-dashboard", () => {
    const files = walkTextFiles(ROOT);
    const hits = [];
    for (const file of files) {
      const text = fs.readFileSync(file, "utf8");
      if (/\b[host redacted]-dashboard\b/.test(text) || /(?<![-\w])[host redacted](?![-\w])/.test(text)) {
        // Allow documenting the forbid list / refusal messages / allowlisted email domain.
        const rel = path.relative(ROOT, file);
        const allowed =
          rel === "README.md" ||
          rel === "scripts/demo-deploy.sh" ||
          rel === "firestore.rules" ||
          rel === "public/js/allowlist.js" ||
          rel === "public/index.html" ||
          rel === "server/lib/pin-demo-project.js" ||
          rel === "server/scripts/poller.js" ||
          rel.startsWith("test/") ||
          rel.startsWith("server/test/");
        if (!allowed) hits.push(rel);
        else {
          if (/\b[host redacted]-dashboard\b/.test(text) && rel !== "README.md" && !rel.startsWith("test/")) {
            hits.push(rel + " ([host redacted]-dashboard)");
          }
        }
      }
    }
    assert.deepEqual(hits, []);
  });

  it("firestore rules allowlist verified password UIDs read-only", () => {
    const rules = read("firestore.rules");
    assert.match(rules, /AUfBJr1j6ETCdGDndoeRyaZ0LX82/);
    assert.match(rules, /G5dU5MCNlRZgO2BE0khLSgz7CE22/);
    assert.match(rules, /email_verified\s*==\s*true/);
    assert.match(rules, /sign_in_provider\s*==\s*'password'/);
    assert.match(rules, /allow read:\s*if isAllowlisted\(\);/);
    assert.match(rules, /allow write:\s*if false;/);
    assert.doesNotMatch(rules, /allow read, write:\s*if true/);
  });

  it("seed-fixtures hard-pins via pin-demo-project like the poller", () => {
    const seed = read("server/scripts/seed-fixtures.js");
    assert.match(seed, /resolvePinnedDemoProject/);
    assert.match(seed, /pin-demo-project/);
    assert.doesNotMatch(seed, /FIREBASE_PROJECT\s*\|\|/);
  });

  it("static shell has no Chatwoot token or service-account private key", () => {
    const files = walkTextFiles(path.join(ROOT, "public"));
    for (const file of files) {
      const text = fs.readFileSync(file, "utf8");
      assert.doesNotMatch(text, /CHATWOOT_API_TOKEN\s*=\s*['"][^'"]+['"]/);
      assert.doesNotMatch(text, /BEGIN PRIVATE KEY/);
      assert.doesNotMatch(text, /"private_key"\s*:/);
      assert.doesNotMatch(text, /DEMO_GATE_PASSWORD\s*=\s*['"][^'"]+['"]/);
    }
  });

  it("gitignore covers chatwoot-cloud.env paths", () => {
    const gi = read(".gitignore");
    assert.match(gi, /^chatwoot-cloud\.env$/m);
    assert.match(gi, /^secrets\/chatwoot-cloud\.env$/m);
    const check = require("node:child_process").spawnSync(
      "git",
      ["check-ignore", "-v", "chatwoot-cloud.env", "secrets/chatwoot-cloud.env"],
      { cwd: ROOT, encoding: "utf8" }
    );
    assert.equal(check.status, 0, check.stderr);
    assert.match(check.stdout, /chatwoot-cloud\.env/);
  });

  it("website / site chat tile is enabled (inbox 156872 is live)", () => {
    const board = read("public/js/board.js");
    assert.match(board, /website:\s*\{\s*name:\s*"Site chat"/);
    assert.doesNotMatch(
      board,
      /website:\s*\{[^}]*disabled:\s*true/
    );
    assert.doesNotMatch(board, /site chat deferred/i);
  });

  it("run-poller-live defaults log/lock under secrets (not /tmp) and unsets CLOUDSDK", () => {
    const sh = read("scripts/run-poller-live.sh");
    assert.doesNotMatch(sh, /\/tmp\/ks-board-demo-poller\.log/);
    assert.match(sh, /poller\.log/);
    assert.match(sh, /poller\.pid/);
    assert.match(sh, /unset CLOUDSDK_CORE_PROJECT/);
    assert.match(sh, /require_secret_mode_0600/);
    assert.match(sh, /acquire_poller_lock/);
    assert.match(sh, /unset KS_REPLY_SEND/);
    assert.match(sh, /--enable-send/);
    assert.match(sh, /KS_REPLY_SEND_OPERATOR/);
  });
});

