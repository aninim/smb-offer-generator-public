/* The Zaphod tab is a view over private/data/zaphod.json. These checks lock
   the file to schema 1 and lock the hub markup to the tab/panel pair. */

"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { describe, it } = require("node:test");

const privateDir = path.join(__dirname, "..", "private");
const dataPath = path.join(privateDir, "data", "zaphod.json");
const htmlPath = path.join(privateDir, "index.html");
const jsPath = path.join(privateDir, "zaphod.js");

const STATUSES = new Set(["active", "paused", "event", "oneoff"]);
const VERDICTS = new Set(["script", "gate", "bot", "kill"]);
const OUTLIER_TYPES = new Set(["chat", "bot", "frequent_routine"]);
const KINDS = new Set(["block", "needs_oren", "warn", "note"]);
const RULE_STATUSES = new Set(["live", "pending"]);
const RULE_IDS = Array.from({ length: 16 }, (_, i) => "R" + (i + 1));

function read(file) {
  assert.ok(fs.existsSync(file), path.relative(privateDir, file) + " is missing");
  return fs.readFileSync(file, "utf8");
}

function load() {
  return JSON.parse(read(dataPath));
}

describe("zaphod.json", () => {
  it("parses as schema 1 with a generated timestamp", () => {
    const data = load();
    assert.equal(data.schema, 1);
    assert.equal(typeof data.generated_at, "string");
    assert.ok(!Number.isNaN(Date.parse(data.generated_at)), "generated_at is ISO");
    assert.equal(typeof data.generated_at_il, "string");
    assert.ok(data.generated_at_il.length > 0);
    assert.equal(typeof data.source, "string");
    assert.ok(data.source.length > 0);
  });

  it("has a week usage block and a four-part split", () => {
    const usage = load().usage;
    assert.equal(typeof usage.week_used_pct, "number");
    assert.ok(usage.week_used_pct >= 0 && usage.week_used_pct <= 100);
    assert.equal(typeof usage.resets_il, "string");
    assert.ok(usage.resets_il.length > 0);
    assert.ok(!Number.isNaN(Date.parse(usage.resets_at)), "resets_at is ISO");
    assert.equal(typeof usage.on_demand, "boolean");
    for (const key of ["chats", "routines", "deleted_routines", "other"]) {
      assert.equal(typeof usage.split[key], "number", key);
      assert.ok(usage.split[key] >= 0, key);
    }
  });

  it("lists each bot with a share and chat, routine and deleted parts", () => {
    const bots = load().bots;
    assert.ok(Array.isArray(bots) && bots.length > 0);
    const seen = new Set();
    for (const bot of bots) {
      assert.equal(typeof bot.bot, "string");
      assert.ok(bot.bot.length > 0);
      assert.ok(!seen.has(bot.bot), bot.bot);
      seen.add(bot.bot);
      for (const key of ["share_pct", "chat_pct", "routine_pct", "deleted_pct"]) {
        assert.equal(typeof bot[key], "number", bot.bot + " " + key);
        assert.ok(bot[key] >= 0, bot.bot + " " + key);
      }
    }
  });

  it("lists every routine with cadence, status and verdict", () => {
    const routines = load().routines;
    assert.ok(Array.isArray(routines) && routines.length > 0);
    for (const routine of routines) {
      assert.equal(typeof routine.bot, "string", routine.name);
      assert.equal(typeof routine.name, "string");
      assert.ok(routine.name.length > 0);
      assert.equal(typeof routine.freq, "string");
      assert.ok(routine.runs_per_week === null || typeof routine.runs_per_week === "number", routine.name);
      assert.ok(STATUSES.has(routine.status), routine.name + " status");
      assert.equal(typeof routine.share_pct, "number", routine.name);
      assert.ok(VERDICTS.has(routine.verdict), routine.name + " verdict");
      assert.equal(typeof routine.frequent, "boolean", routine.name);
    }
  });

  it("lists outliers as chat, bot or frequent routine", () => {
    const outliers = load().outliers;
    assert.ok(Array.isArray(outliers));
    for (const item of outliers) {
      assert.ok(OUTLIER_TYPES.has(item.type), item.label);
      assert.equal(typeof item.label, "string");
      assert.ok(item.label.length > 0);
      assert.equal(typeof item.value_pct, "number", item.label);
      assert.equal(typeof item.why, "string", item.label);
      if (Object.prototype.hasOwnProperty.call(item, "runs_per_week")) {
        assert.equal(typeof item.runs_per_week, "number", item.label);
      }
    }
  });

  it("has rules R1–R16, each with an id, kind and title", () => {
    const rules = load().rules;
    assert.ok(Array.isArray(rules));
    assert.deepEqual(
      rules.map((rule) => rule.id),
      RULE_IDS
    );
    for (const rule of rules) {
      assert.equal(typeof rule.id, "string");
      assert.ok(KINDS.has(rule.kind), rule.id);
      assert.equal(typeof rule.title, "string", rule.id);
      assert.ok(rule.title.length > 0, rule.id);
      assert.ok(RULE_STATUSES.has(rule.status), rule.id);
      if (Object.prototype.hasOwnProperty.call(rule, "note")) {
        assert.equal(typeof rule.note, "string", rule.id);
      }
    }
  });

  it("keeps secrets and contact details out of the file", () => {
    const raw = read(dataPath);
    assert.doesNotMatch(raw, /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    assert.doesNotMatch(raw, /api[_-]?key|BEGIN (RSA |OPENSSH )?PRIVATE|Bearer\s+[A-Za-z0-9]/i);
    assert.doesNotMatch(raw, /\bpassword\b|\bsecret[_-]?key\b/i);
  });
});

describe("zaphod tab", () => {
  it("adds the tab and panel pair after Workflows", () => {
    const html = read(htmlPath);
    assert.match(html, /id="tab-zaphod"/);
    assert.match(html, /class="hub-tab"/);
    assert.match(html, /data-tab="zaphod"/);
    assert.match(html, /aria-controls="panel-zaphod"/);
    assert.match(html, /aria-selected="false"/);
    assert.match(html, /id="panel-zaphod"/);
    assert.match(html, /role="tabpanel"/);
    assert.match(html, /aria-labelledby="tab-zaphod"/);
    assert.match(html, /data-zaphod-root/);
    assert.match(html, /class="hub-tab-name">Zaphod</);
    assert.match(html, /routines(?:\s|&middot;)+usage(?:\s|&middot;)+rules/);
    assert.match(html, /<script src="\.\/zaphod\.js" defer><\/script>/);

    const workflows = html.indexOf('id="tab-workflows"');
    const zaphod = html.indexOf('id="tab-zaphod"');
    const finance = html.indexOf('id="tab-finance"');
    assert.ok(workflows !== -1 && workflows < zaphod && zaphod < finance, "tab sits after Workflows");

    const panelW = html.indexOf('id="panel-workflows"');
    const panelZ = html.indexOf('id="panel-zaphod"');
    assert.ok(panelW !== -1 && panelW < panelZ, "panel sits with the other boards");
  });

  it("fetches the gated json and escapes every string", () => {
    const js = read(jsPath);
    assert.match(js, /fetch\("\.\/data\/zaphod\.json", \{ cache: "no-store" \}\)/);
    assert.match(js, /function esc\(/);
    assert.match(js, /status === 401/);
    assert.match(js, /\/login\?next=/);
    assert.match(js, /hub:tabshown/);
    assert.match(js, /tab === "zaphod"/);
    assert.doesNotMatch(js, /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  });
});
