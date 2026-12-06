"use strict";

const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { describe, it, afterEach } = require("node:test");

const ROOT = path.resolve(__dirname, "..");
const SCRIPT = path.join(ROOT, "scripts", "demo-deploy.sh");
const RC_PATH = path.join(ROOT, ".firebaserc");
const RC_BACKUP = fs.readFileSync(RC_PATH, "utf8");

function run(env = {}, args = []) {
  return spawnSync("bash", [SCRIPT, ...args], {
    cwd: ROOT,
    env: { ...process.env, ...env },
    encoding: "utf8",
  });
}

function writeRc(contents) {
  fs.writeFileSync(RC_PATH, contents, "utf8");
}

afterEach(() => {
  fs.writeFileSync(RC_PATH, RC_BACKUP, "utf8");
});

describe("demo-deploy.sh", () => {
  it("refuses --project [host redacted]", () => {
    const res = run({ DEMO_DEPLOY_DRY_RUN: "1" }, ["--project", "[host redacted]"]);
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /REFUSED/);
    assert.match(res.stderr, /[host redacted]/i);
    assert.doesNotMatch(res.stdout + res.stderr, /firebase deploy/);
  });

  it("refuses uppercase and mixed-case [page redacted]", () => {
    const upper = run({ DEMO_DEPLOY_DRY_RUN: "1" }, ["--project", "[page redacted]"]);
    assert.notEqual(upper.status, 0);
    assert.match(upper.stderr, /REFUSED/);

    const mixed = run({ DEMO_DEPLOY_DRY_RUN: "1", GCLOUD_PROJECT: "[page redacted]" });
    assert.notEqual(mixed.status, 0);
    assert.match(mixed.stderr, /GCLOUD_PROJECT/);
  });

  it("refuses [host redacted]* site/project forms", () => {
    for (const id of ["[host redacted]-dashboard", "[host redacted]-brain-dump", "[host redacted]-flow-abc", "[page redacted]-flow-x"]) {
      const res = run({ DEMO_DEPLOY_DRY_RUN: "1" }, ["--project", id]);
      assert.notEqual(res.status, 0, id);
      assert.match(res.stderr, /REFUSED/, id);
    }
  });

  it("refuses GCLOUD_PROJECT=[host redacted]", () => {
    const res = run({ DEMO_DEPLOY_DRY_RUN: "1", GCLOUD_PROJECT: "[host redacted]" });
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /GCLOUD_PROJECT/);
  });

  it("refuses FIREBASE_PROJECT=[host redacted]", () => {
    const res = run({ DEMO_DEPLOY_DRY_RUN: "1", FIREBASE_PROJECT: "[host redacted]" });
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /FIREBASE_PROJECT/);
  });

  it("refuses GOOGLE_CLOUD_PROJECT=[host redacted]", () => {
    const res = run({ DEMO_DEPLOY_DRY_RUN: "1", GOOGLE_CLOUD_PROJECT: "[host redacted]" });
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /GOOGLE_CLOUD_PROJECT/);
  });

  it("refuses CLOUDSDK_CORE_PROJECT=[host redacted]", () => {
    const res = run({ DEMO_DEPLOY_DRY_RUN: "1", CLOUDSDK_CORE_PROJECT: "[host redacted]" });
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /CLOUDSDK_CORE_PROJECT/);
  });

  it("refuses .firebaserc alias that resolves to [host redacted]", () => {
    writeRc(JSON.stringify({
      projects: { default: "prod", prod: "[host redacted]" },
      targets: {},
    }, null, 2));
    const res = run({
      DEMO_DEPLOY_DRY_RUN: "1",
      GCLOUD_PROJECT: "ks-board-demo",
      FIREBASE_PROJECT: "ks-board-demo",
      GOOGLE_CLOUD_PROJECT: "ks-board-demo",
      CLOUDSDK_CORE_PROJECT: "ks-board-demo",
    });
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /REFUSED/);
    assert.match(res.stderr, /\.firebaserc/);
  });

  it("refuses .firebaserc that embeds a [host redacted]* hosting site id", () => {
    writeRc(JSON.stringify({
      projects: { default: "ks-board-demo" },
      targets: {
        "ks-board-demo": {
          hosting: { demo: ["[host redacted]-flow-prod"] },
        },
      },
    }, null, 2));
    const res = run({
      DEMO_DEPLOY_DRY_RUN: "1",
      GCLOUD_PROJECT: "ks-board-demo",
      FIREBASE_PROJECT: "ks-board-demo",
    });
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /REFUSED/);
    assert.match(res.stderr, /\.firebaserc/);
  });

  it("fails closed on malformed .firebaserc", () => {
    writeRc("{ not-json");
    const res = run({
      DEMO_DEPLOY_DRY_RUN: "1",
      GCLOUD_PROJECT: "ks-board-demo",
      FIREBASE_PROJECT: "ks-board-demo",
    });
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /REFUSED|malformed|parse/i);
  });

  it("dry-runs happily for ks-board-demo", () => {
    const res = run({
      DEMO_DEPLOY_DRY_RUN: "1",
      GCLOUD_PROJECT: "ks-board-demo",
      FIREBASE_PROJECT: "ks-board-demo",
      GOOGLE_CLOUD_PROJECT: "ks-board-demo",
      CLOUDSDK_CORE_PROJECT: "ks-board-demo",
    });
    assert.equal(res.status, 0, res.stderr);
    assert.match(res.stdout, /dry-run/);
    assert.match(res.stdout, /ks-board-demo/);
    assert.match(res.stdout, /hosting:demo,firestore:rules/);
    assert.doesNotMatch(res.stdout, /functions/);
  });
});
