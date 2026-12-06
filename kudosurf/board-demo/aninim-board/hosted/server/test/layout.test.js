/* The gate only holds if the sensitive files are not sitting in a Firebase
 * Hosting public directory, where the CDN would serve them straight off disk
 * and never call the function. That is a property of the repo layout and of
 * firebase.json, not of gate.js, so it gets its own test. */

"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { describe, it } = require("node:test");

const repoRoot = path.resolve(__dirname, "..", "..", "..");
const publicDir = path.join(repoRoot, "hosted", "public");

/* Everything Hosting is allowed to serve without asking the gate. Adding to
   this list is a deliberate decision to make a file world-readable. */
const PUBLIC_ALLOWLIST = new Set(["robots.txt"]);

function walk(dir, prefix) {
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const relative = prefix ? prefix + "/" + entry.name : entry.name;
    if (entry.isDirectory()) found.push(...walk(path.join(dir, entry.name), relative));
    else found.push(relative);
  }
  return found;
}

describe("repo layout", () => {
  it("keeps the hosting public directory down to files that may be world-readable", () => {
    const served = walk(publicDir, "");
    for (const file of served) {
      assert.ok(PUBLIC_ALLOWLIST.has(file), "hosted/public/" + file + " would be served without the gate");
    }
  });

  it("keeps hub content out of the hosting public directory", () => {
    for (const file of walk(publicDir, "")) {
      const body = fs.readFileSync(path.join(publicDir, file), "utf8");
      for (const marker of ["balance_ils", "hub-panel", "finance.json"]) {
        assert.ok(!body.includes(marker), "hosted/public/" + file + " looks like hub content");
      }
    }
  });

  it("keeps the gated hub where only the function can read it", () => {
    for (const file of ["index.html", "hub.css", "finance.js", "data/finance.json", "data/track-menu.json", "ops/index.html"]) {
      assert.ok(fs.existsSync(path.join(__dirname, "..", "private", file)), "private/" + file + " is missing");
    }
  });
});

describe("firebase.json", () => {
  const config = JSON.parse(fs.readFileSync(path.join(repoRoot, "firebase.json"), "utf8"));
  const dashboard = config.hosting.find((site) => site.target === "dashboard");

  it("points the dashboard site at the login-only public directory", () => {
    assert.equal(dashboard.public, "hosted/public");
  });

  it("routes every unmatched path through the gate function", () => {
    assert.deepEqual(dashboard.rewrites, [
      { source: "**", function: { functionId: "dashboardgate", region: "us-central1" } },
    ]);
  });

  it("deploys the gate from this directory without dropping the gated content", () => {
    const codebase = config.functions.find((entry) => entry.source === "hosted/server");
    assert.ok(codebase, "hosted/server is not registered as a functions codebase");
    for (const pattern of codebase.ignore || []) {
      assert.ok(!pattern.startsWith("private"), "the function bundle must include private/");
      assert.ok(!pattern.startsWith("login"), "the function bundle must include login/");
    }
  });

  it("keeps the raw devops registry out of every hosting root", () => {
    const registry = path.join(repoRoot, "ops", "registry");
    const roots = [publicDir, path.join(repoRoot, "public"), path.join(repoRoot, "hosted", "server")];
    const dist = path.join(repoRoot, "dist");
    if (fs.existsSync(dist)) roots.push(dist);
    for (const parent of roots) {
      if (!fs.existsSync(registry)) continue;
      const rel = path.relative(parent, registry);
      assert.ok(rel.startsWith(".."), "ops/registry must stay outside " + parent);
    }
    for (const parent of [publicDir, path.join(repoRoot, "public")]) {
      for (const file of walk(parent, "")) {
        const body = fs.readFileSync(path.join(parent, file));
        const text = body.toString("utf8");
        assert.ok(!text.includes("inv-B1"), file + " would publish registry evidence");
        assert.ok(!text.includes("snapshot_imported"), file + " would publish the event log");
      }
    }
  });

  it("leaves the brain-dump PWA site alone (SPA rewrite to index.html, no gate)", () => {
    const site = config.hosting.find((entry) => entry.target === "brain-dump");
    assert.equal(site.public, "dist");
    assert.deepEqual(site.rewrites, [{ source: "**", destination: "/index.html" }]);
  });
});
