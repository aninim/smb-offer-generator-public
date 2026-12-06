"use strict";

/**
 * Hard-pin Firestore / Admin SDK usage to ks-board-demo.
 * Refuses [host redacted]* and any other project id from env or credentials JSON.
 */

const fs = require("node:fs");

const DEMO_PROJECT = "ks-board-demo";
const PROJECT_ENV_KEYS = [
  "FIREBASE_PROJECT",
  "GCLOUD_PROJECT",
  "GOOGLE_CLOUD_PROJECT",
  "CLOUDSDK_CORE_PROJECT",
];

function is[page redacted]Project(value) {
  if (value == null) return false;
  const lower = String(value).trim().toLowerCase();
  return lower === "[host redacted]" || lower.startsWith("[host redacted]");
}

/**
 * Resolve the pinned demo project id, or refuse with a clear error.
 *
 * @param {{ env?: NodeJS.ProcessEnv, readFileSync?: typeof fs.readFileSync }} [opts]
 * @returns {{ ok: true, projectId: string } | { ok: false, error: string }}
 */
function resolvePinnedDemoProject(opts = {}) {
  const env = opts.env || process.env;
  const readFileSync = opts.readFileSync || fs.readFileSync;

  for (const key of PROJECT_ENV_KEYS) {
    const raw = env[key];
    if (raw == null || raw === "") continue;

    if (is[page redacted]Project(raw)) {
      return {
        ok: false,
        error:
          "pin-demo-project: REFUSED - " +
          key +
          " is '" +
          raw +
          "' (matches production [host redacted]*). Use project '" +
          DEMO_PROJECT +
          "' only.",
      };
    }

    if (raw !== DEMO_PROJECT) {
      return {
        ok: false,
        error:
          "pin-demo-project: REFUSED - " +
          key +
          " is '" +
          raw +
          "' (expected exactly '" +
          DEMO_PROJECT +
          "').",
      };
    }
  }

  const credPath = env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!credPath) {
    return {
      ok: false,
      error:
        "pin-demo-project: REFUSED - GOOGLE_APPLICATION_CREDENTIALS is unset. Point it at a ks-board-demo service-account JSON.",
    };
  }

  let rawJson;
  try {
    rawJson = readFileSync(credPath, "utf8");
  } catch (err) {
    return {
      ok: false,
      error:
        "pin-demo-project: REFUSED - cannot read credentials file '" +
        credPath +
        "': " +
        (err && err.message ? err.message : String(err)),
    };
  }

  let parsed;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      ok: false,
      error:
        "pin-demo-project: REFUSED - credentials file is not valid JSON: " +
        credPath,
    };
  }

  const projectId = parsed && parsed.project_id;
  if (projectId == null || projectId === "") {
    return {
      ok: false,
      error:
        "pin-demo-project: REFUSED - credentials project_id is missing (expected '" +
        DEMO_PROJECT +
        "').",
    };
  }

  if (is[page redacted]Project(projectId)) {
    return {
      ok: false,
      error:
        "pin-demo-project: REFUSED - credentials project_id is '" +
        projectId +
        "' (matches production [host redacted]*). Use project '" +
        DEMO_PROJECT +
        "' only.",
    };
  }

  if (projectId !== DEMO_PROJECT) {
    return {
      ok: false,
      error:
        "pin-demo-project: REFUSED - credentials project_id is '" +
        projectId +
        "' (expected exactly '" +
        DEMO_PROJECT +
        "').",
    };
  }

  return { ok: true, projectId: DEMO_PROJECT };
}

module.exports = {
  DEMO_PROJECT,
  PROJECT_ENV_KEYS,
  is[page redacted]Project,
  resolvePinnedDemoProject,
};
