"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { describe, it, before, after } = require("node:test");

const {
  DEMO_PROJECT,
  PROJECT_ENV_KEYS,
  resolvePinnedDemoProject,
} = require("../lib/pin-demo-project");

const TEMP_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "ks-pin-demo-"));

function writeCreds(projectId, name) {
  const filePath = path.join(TEMP_DIR, name);
  const body =
    projectId === undefined
      ? JSON.stringify({ client_email: "sa@example.com", type: "service_account" })
      : JSON.stringify({
          project_id: projectId,
          client_email: "sa@example.com",
          type: "service_account",
        });
  fs.writeFileSync(filePath, body, "utf8");
  return filePath;
}

function baseEnv(credPath) {
  const env = {
    GOOGLE_APPLICATION_CREDENTIALS: credPath,
  };
  for (const key of PROJECT_ENV_KEYS) {
    delete env[key];
  }
  return env;
}

before(() => {
  // Ensure temp dir exists for all cases.
  fs.mkdirSync(TEMP_DIR, { recursive: true });
});

after(() => {
  fs.rmSync(TEMP_DIR, { recursive: true, force: true });
});

describe("resolvePinnedDemoProject", () => {
  it("allows unset project env + ks-board-demo credentials", () => {
    const credPath = writeCreds(DEMO_PROJECT, "ok-demo.json");
    const result = resolvePinnedDemoProject({ env: baseEnv(credPath) });
    assert.equal(result.ok, true);
    assert.equal(result.projectId, DEMO_PROJECT);
  });

  for (const key of PROJECT_ENV_KEYS) {
    it("refuses " + key + "=[host redacted]", () => {
      const credPath = writeCreds(DEMO_PROJECT, "cred-" + key + "-[host redacted].json");
      const env = baseEnv(credPath);
      env[key] = "[host redacted]";
      const result = resolvePinnedDemoProject({ env });
      assert.equal(result.ok, false);
      assert.match(result.error, /[host redacted]/i);
      assert.match(result.error, new RegExp(key));
    });
  }

  it("refuses uppercase [page redacted]", () => {
    const credPath = writeCreds(DEMO_PROJECT, "cred-upper.json");
    const env = baseEnv(credPath);
    env.FIREBASE_PROJECT = "[page redacted]";
    const result = resolvePinnedDemoProject({ env });
    assert.equal(result.ok, false);
    assert.match(result.error, /[host redacted]/i);
  });

  it("refuses [host redacted]* prefix ([host redacted]-flow-x)", () => {
    const credPath = writeCreds(DEMO_PROJECT, "cred-prefix.json");
    const env = baseEnv(credPath);
    env.GCLOUD_PROJECT = "[host redacted]-flow-x";
    const result = resolvePinnedDemoProject({ env });
    assert.equal(result.ok, false);
    assert.match(result.error, /[host redacted]/i);
  });

  it("refuses other non-demo project env values", () => {
    const credPath = writeCreds(DEMO_PROJECT, "cred-other-env.json");
    const env = baseEnv(credPath);
    env.GOOGLE_CLOUD_PROJECT = "some-other-project";
    const result = resolvePinnedDemoProject({ env });
    assert.equal(result.ok, false);
    assert.match(result.error, /some-other-project/);
  });

  it("allows env vars set to ks-board-demo with matching credentials", () => {
    const credPath = writeCreds(DEMO_PROJECT, "cred-all-ok.json");
    const env = baseEnv(credPath);
    for (const key of PROJECT_ENV_KEYS) {
      env[key] = DEMO_PROJECT;
    }
    const result = resolvePinnedDemoProject({ env });
    assert.equal(result.ok, true);
    assert.equal(result.projectId, DEMO_PROJECT);
  });

  it("refuses credentials project_id [host redacted] even if env says demo", () => {
    const credPath = writeCreds("[host redacted]", "cred-sa-[host redacted].json");
    const env = baseEnv(credPath);
    env.FIREBASE_PROJECT = DEMO_PROJECT;
    const result = resolvePinnedDemoProject({ env });
    assert.equal(result.ok, false);
    assert.match(result.error, /[host redacted]/i);
  });

  it("refuses credentials project_id [host redacted]-something even if env says demo", () => {
    const credPath = writeCreds("[host redacted]-something", "cred-sa-[host redacted]-prefix.json");
    const env = baseEnv(credPath);
    env.FIREBASE_PROJECT = DEMO_PROJECT;
    const result = resolvePinnedDemoProject({ env });
    assert.equal(result.ok, false);
    assert.match(result.error, /[host redacted]/i);
  });

  it("refuses credentials project_id other-proj even if env says demo", () => {
    const credPath = writeCreds("other-proj", "cred-sa-other.json");
    const env = baseEnv(credPath);
    env.FIREBASE_PROJECT = DEMO_PROJECT;
    const result = resolvePinnedDemoProject({ env });
    assert.equal(result.ok, false);
    assert.match(result.error, /other-proj/);
  });

  it("refuses credentials project_id missing", () => {
    const credPath = writeCreds(undefined, "cred-missing-project.json");
    const env = baseEnv(credPath);
    env.FIREBASE_PROJECT = DEMO_PROJECT;
    const result = resolvePinnedDemoProject({ env });
    assert.equal(result.ok, false);
    assert.match(result.error, /project_id is missing/);
  });
});
