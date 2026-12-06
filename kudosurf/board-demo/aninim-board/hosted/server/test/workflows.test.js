/* The Workflows tab replaces Ops and More. These checks lock the data file to
   schema 1 and lock the hub to the new tab, the aliases, and the live-only motion. */

"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { describe, it } = require("node:test");

const privateDir = path.join(__dirname, "..", "private");
const dataPath = path.join(privateDir, "data", "workflows.json");
const htmlPath = path.join(privateDir, "index.html");
const jsPath = path.join(privateDir, "hub.js");
const cssPath = path.join(privateDir, "hub.css");

const CATEGORIES = new Set(["pipeline", "coding", "routines", "scripts", "skills"]);
const STATUSES = new Set(["live", "scheduled", "paused", "idle"]);
const GROUPS = new Set(["ours", "clients"]);
const TYPES = new Set(["site", "board", "bot", "workflow"]);
const HOSTS = new Set(["Firebase", "Cloudflare", "Vercel", "WP", "Squarespace", "Grok Bot"]);
const DEP_STATUSES = new Set(["live", "staging", "down"]);
const RAW_IP = /\b\d{1,3}(?:\.\d{1,3}){3}\b/;

function read(file) {
  assert.ok(fs.existsSync(file), path.relative(privateDir, file) + " is missing");
  return fs.readFileSync(file, "utf8");
}

describe("workflows.json", () => {
  it("parses, and every item has a valid category, status and unique id", () => {
    const data = JSON.parse(read(dataPath));
    assert.equal(data.schema, 1);
    assert.ok(Array.isArray(data.items) && data.items.length > 0);
    const ids = new Set();
    const tally = { live: 0, scheduled: 0, paused: 0, idle: 0 };
    for (const item of data.items) {
      assert.ok(CATEGORIES.has(item.category), item.id + " category");
      assert.ok(STATUSES.has(item.status), item.id + " status");
      assert.equal(typeof item.id, "string");
      assert.ok(item.id.length > 0);
      assert.ok(!ids.has(item.id), "duplicate id " + item.id);
      ids.add(item.id);
      tally[item.status] += 1;
    }
    assert.deepEqual(data.counts, tally);
  });

  it("checks every deployment and matches the group tallies", () => {
    const data = JSON.parse(read(dataPath));
    const deployments = data.deployments;
    assert.equal(typeof deployments.checked_at_il, "string");
    assert.ok(Array.isArray(deployments.items) && deployments.items.length > 0);
    const tally = { ours: {}, clients: {} };
    const ids = new Set();
    for (const item of deployments.items) {
      assert.ok(GROUPS.has(item.group), item.id + " group");
      assert.ok(TYPES.has(item.type), item.id + " type");
      assert.ok(HOSTS.has(item.host), item.id + " host");
      assert.ok(DEP_STATUSES.has(item.status), item.id + " status");
      assert.equal(typeof item.gated, "boolean", item.id + " gated");
      assert.ok(item.url === null || /^https:\/\//.test(item.url), item.id + " url");
      if (typeof item.url === "string") assert.doesNotMatch(item.url, RAW_IP);
      assert.ok(!ids.has(item.id), "duplicate deployment " + item.id);
      ids.add(item.id);
      tally[item.group][item.status] = (tally[item.group][item.status] || 0) + 1;
    }
    assert.deepEqual(deployments.counts, tally);
    assert.doesNotMatch(JSON.stringify(deployments), RAW_IP);
  });
});

describe("workflows tab", () => {
  it("replaces the Ops tab", () => {
    const html = read(htmlPath);
    assert.match(html, /data-tab="workflows"/);
    assert.match(html, /id="panel-workflows"/);
    assert.match(html, /data-workflows-root/);
    assert.match(html, /class="hub-tab-name">Workflows</);
    assert.doesNotMatch(html, /data-tab="ops"/);
    assert.doesNotMatch(html, /id="panel-ops"/);
    assert.doesNotMatch(html, /data-tab="more"/);
    assert.doesNotMatch(html, /id="panel-more"/);
    assert.doesNotMatch(html, /tab-more/);
    assert.match(html, /<script src="\.\/workflows\.js" defer><\/script>/);
  });

  it("drops Tailscale-range addresses from the private tree", () => {
    const tailscale = /\b100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])(?:\.\d{1,3}){2}\b/;
    const hits = [];
    function walk(dir) {
      for (const name of fs.readdirSync(dir)) {
        const full = path.join(dir, name);
        if (fs.statSync(full).isDirectory()) walk(full);
        else if (tailscale.test(fs.readFileSync(full).toString("latin1"))) hits.push(path.relative(privateDir, full));
      }
    }
    walk(privateDir);
    assert.deepEqual(hits, []);
  });

  it("keeps every data url on https and checks the scheme before linking", () => {
    for (const file of ["workflows.json", "zaphod.json"]) {
      const raw = read(path.join(privateDir, "data", file));
      const urls = [];
      (function walk(value) {
        if (Array.isArray(value)) {
          value.forEach(walk);
          return;
        }
        if (!value || typeof value !== "object") return;
        for (const [key, child] of Object.entries(value)) {
          if (key === "url") urls.push(child);
          walk(child);
        }
      })(JSON.parse(raw));
      for (const url of urls) {
        assert.ok(url === null || /^https:\/\//.test(url), file + " url " + url);
      }
      const schemes = raw.match(/[a-z][a-z0-9+.-]*:\/\//gi) || [];
      for (const scheme of schemes) assert.match(scheme, /^https:\/\//i, file);
    }
    const schemeCheck = /\/\^https\?:\\\/\\\/\/i\.test\(/;
    assert.match(read(path.join(privateDir, "workflows.js")), schemeCheck);
    assert.match(read(path.join(privateDir, "zaphod.js")), schemeCheck);
    assert.match(read(path.join(privateDir, "finance.js")), schemeCheck);
    assert.match(read(path.join(privateDir, "ops", "app.js")), schemeCheck);
  });

  it("aliases #ops and #more to workflows", () => {
    const hub = read(jsPath);
    assert.match(hub, /ALIASES\s*=\s*\{\s*ops:\s*"workflows"\s*,\s*more:\s*"workflows"\s*\}/);
  });

  it("uses the icon-card layout without fabricated load or production claims", () => {
    const js = read(path.join(privateDir, "workflows.js"));
    assert.match(js, /class="wf-engine/);
    assert.match(js, /class="wf-track"/);
    assert.match(js, /load not connected/);
    assert.match(js, /freshness unknown/);
    assert.match(js, /is-unknown|status : "unknown"|: "unknown"/);
    assert.doesNotMatch(js, /Core Engines|High-Effort|Dads'42 Field Notes|Home Assistant/);
    assert.doesNotMatch(js, /progress|Production|load:\s*\d+|width:\s*`\$\{/);
    assert.doesNotMatch(js, /DEP_STATUS\[status\] \? status : "down"/);
    const css = read(cssPath);
    assert.match(css, /#panel-workflows \.wf-dot\.is-unknown/);
    assert.match(css, /#panel-workflows \.wf-grid/);
    assert.match(css, /#panel-workflows \.wf-track/);
    assert.match(css, /minmax\(0,/);
  });

  it("keeps the live animation under prefers-reduced-motion: no-preference", () => {
    const css = read(cssPath);
    const parts = css.split("@media (prefers-reduced-motion: no-preference)");
    assert.ok(parts.length > 1, "missing no-preference block");
    const motion = parts.slice(1).join("\n");
    assert.match(motion, /@keyframes wf-pulse/);
    assert.match(motion, /wf-pulse\s+2\.4s\s+ease-out\s+infinite/);
    assert.match(motion, /background-position/);
    assert.match(motion, /1\.6s\s+linear\s+infinite/);
  });
});
