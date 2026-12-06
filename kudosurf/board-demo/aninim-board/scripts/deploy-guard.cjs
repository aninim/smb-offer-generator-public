#!/usr/bin/env node
/* Deploy guard for the dashboard codebase + hosting (firebase.json predeploy).
 *
 * Why: on 26 Oct 2026 12:05 PHT a deploy from a stale [host redacted]-extras checkout
 * overwrote the live board functions and hosting. This refuses such deploys:
 *   1. origin must be aninim/board (or its old name aninim/brain-dump);
 *   2. no uncommitted changes to tracked files;
 *   3. HEAD must equal origin/master (fetched now). If the fetch is impossible
 *      (a machine without GitHub access), step 4 alone must prove lineage;
 *   4. the live build's commit (GET /api/deploy, bot token) must be an ancestor
 *      of HEAD, so an older checkout can never roll live back.
 * Then it writes hosted/server/deploy-info.json (gitignored) so the next deploy
 * can do step 4.
 *
 * Escapes (logged loudly): DEPLOY_GUARD_BOOTSTRAP=1 (live has no /api/deploy yet),
 * DEPLOY_GUARD_OVERRIDE="<reason>" (emergency, skips 3-4). */
"use strict";
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const LIVE = process.env.DEPLOY_GUARD_LIVE || "https://[host redacted]-dashboard.web.app/api/deploy";
const TOKEN_FILE = process.env.BOARD_BOT_TOKEN_FILE || "/workspace/board-app/bot-token";
const REPO_RE = /github\.com[:/]aninim\/(board|brain-dump)(\.git)?\/?$/i;

const git = (...a) => execFileSync("git", ["-C", ROOT, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const fail = (m) => { console.error("deploy-guard: REFUSED - " + m); process.exit(1); };
const warn = (m) => console.error("deploy-guard: " + m);

function isAncestor(a, b) {
  try { execFileSync("git", ["-C", ROOT, "merge-base", "--is-ancestor", a, b], { stdio: "ignore" }); return true; } catch (_) { return false; }
}

async function liveCommit() {
  let token = process.env.BOARD_BOT_TOKEN || "";
  if (!token && fs.existsSync(TOKEN_FILE)) token = fs.readFileSync(TOKEN_FILE, "utf8").trim();
  if (!token) return { error: "no bot token (BOARD_BOT_TOKEN or BOARD_BOT_TOKEN_FILE)" };
  try {
    const r = await fetch(LIVE, { headers: { Authorization: "Bearer " + token, "X-Board-Actor": "deploy-guard" } });
    if (!r.ok) return { error: "GET /api/deploy -> " + r.status };
    const j = await r.json();
    return j.commit ? { commit: j.commit } : { error: "live build has no deploy-info (pre-guard build)" };
  } catch (e) {
    return { error: "GET /api/deploy failed: " + e.message };
  }
}

async function main() {
  const write = process.argv.includes("--write");
  let origin = "";
  try { origin = git("remote", "get-url", "origin"); } catch (_) { fail("no origin remote"); }
  const pushUrl = (() => { try { return git("remote", "get-url", "--push", "origin"); } catch (_) { return origin; } })();
  if (!REPO_RE.test(origin) && !REPO_RE.test(pushUrl)) fail(`origin is ${origin}, not aninim/board. Deploy the board only from an aninim/board checkout.`);
  if (git("status", "--porcelain", "--untracked-files=no")) fail("uncommitted changes to tracked files");
  const head = git("rev-parse", "HEAD");
  const override = (process.env.DEPLOY_GUARD_OVERRIDE || "").trim();

  if (override) {
    warn(`OVERRIDE (${override}): skipping origin/master and live-lineage checks for ${head.slice(0, 10)}`);
  } else {
    let fetched = false;
    try { execFileSync("git", ["-C", ROOT, "fetch", "-q", "origin", "master"], { stdio: "ignore", timeout: 30000 }); fetched = true; } catch (_) { /* offline */ }
    if (fetched) {
      const om = git("rev-parse", "origin/master");
      if (om !== head) fail(`HEAD ${head.slice(0, 10)} is not origin/master ${om.slice(0, 10)}. Pull master (or merge your PR) first.`);
    } else {
      warn("could not fetch origin master; relying on the live-lineage check");
    }
    const live = await liveCommit();
    if (live.commit) {
      try { git("cat-file", "-e", live.commit + "^{commit}"); } catch (_) { fail(`live build ${live.commit.slice(0, 10)} is not in this checkout: it is stale. Pull master first.`); }
      if (!isAncestor(live.commit, head)) fail(`live build ${live.commit.slice(0, 10)} is not an ancestor of HEAD ${head.slice(0, 10)}: this checkout is behind or diverged.`);
    } else if (process.env.DEPLOY_GUARD_BOOTSTRAP === "1") {
      warn(`BOOTSTRAP: ${live.error}; allowed once`);
    } else if (!fetched) {
      fail(`cannot prove this checkout is current: no fetch and ${live.error}`);
    } else {
      warn(`live lineage unknown (${live.error}); origin/master check passed`);
    }
  }

  if (write) {
    const info = { commit: head, deployedAt: new Date().toISOString(), repo: "aninim/board", override: override || undefined };
    fs.writeFileSync(path.join(ROOT, "hosted", "server", "deploy-info.json"), JSON.stringify(info) + "\n");
  }
  console.error(`deploy-guard: ok ${head.slice(0, 10)}${write ? " (deploy-info written)" : ""}`);
}

main().catch((e) => fail(e.stack || String(e)));
