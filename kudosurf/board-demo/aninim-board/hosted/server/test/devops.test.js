"use strict";

const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const crypto = require("node:crypto");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const { after, describe, it } = require("node:test");

const { createGate, mintToken } = require("../gate");
const model = require("../private/devops-model");
const importer = require("../../../ops/registry/import");

const repoRoot = path.resolve(__dirname, "..", "..", "..");
const snapDir = path.join(repoRoot, "ops", "registry", "snapshots", "2026-11-07");
const FIXTURE_PASSWORD = "fixture-password-not-the-real-one";
const WEEK = model.WEEK_MS;
const servers = [];

after(() => {
  for (const server of servers) server.close();
});

function row(extra) {
  return Object.assign({
    id: "inv-T1",
    source_id: "T1",
    kind: "node",
    owner: "Asi",
    name: "sample",
    configured: "enabled",
    running_observed: "no",
    last_run_observed: "Nov7",
    trigger: "on demand",
    usage: { value: "none", scope: "share of all Grok Bot usage, 7d window Oct31–Nov7 UTC", additive: false },
    evidence: { source: "fixture", snapshot_at: "2026-11-07T09:43:00+08:00", freshness: "snapshot, not live" }
  }, extra || {});
}

function packFrom(rows, events) {
  return model.exportPack(model.projectSnapshots([{ nodes: rows }]), events || []);
}

describe("registry schema", () => {
  it("rejects unknown kinds, numeric usage, and non-string observation times", () => {
    assert.throws(() => model.recordFromRow(row({ kind: "surprise" })), /unknown kind/);
    assert.throws(() => model.recordFromRow(row({ usage: { value: 0, scope: "x", additive: false } })), /usage value/);
    assert.throws(() => model.recordFromRow(row({ owner: 7 })), /owner/);
    assert.throws(() => model.recordFromRow(row({ owner: { name: "Asi" } })), /owner/);
    const measuredZero = model.usageLabel(model.recordFromRow(row({ usage: { value: "0", scope: "provider share, 7d window Oct31–Nov7 UTC", additive: false } })).usage);
    assert.equal(measuredZero.text, "0");
    assert.notEqual(measuredZero.text, "unknown");
    assert.throws(() => model.recordFromRow(row({ last_run_observed: 0 })), /last_run/);
    assert.throws(() => model.recordFromRow(row({ usage: { value: "1%", scope: "x", additive: true } })), /non-additive/);
    assert.deepEqual(model.validateRecord({ id: "", source_id: "x", kind: "nope" }).length > 0, true);
  });

  it("keeps a group row as one record and preserves partial dates", () => {
    const group = model.recordFromRow(row({ id: "g1", source_id: "G1", kind: "aggregate", name: "parent set" }));
    assert.equal(group.kind, "group");
    const partial = model.recordFromRow(row({ last_run_observed: "Oct13 / Oct4 13:01:15 / Nov5 / never", last_run_observed_unused: null }));
    assert.equal(partial.last_run_observed, "Oct13 / Oct4 13:01:15 / Nov5 / never");
    assert.equal(partial.next_run, null);
    assert.equal(model.show(partial.next_run), "unknown");
  });

  it("drops unsafe urls and keeps the allowlisted hosts", () => {
    const attacks = [
      "javascript:alert(1)",
      "http://github.com/aninim/board",
      "https://github.com.evil/x",
      "https://user:pass@github.com/a",
      "https://cursor.com/settings",
      "https://example.com/agents/1",
      "https://github.com/aninim/board/pull/9?token=secret",
      "https://github.com/aninim/board/pull/9#frag",
      "https://cursor.com/agents/bc-1?session=secret",
      "https://www.cursor.com/agents/bc-1#token"
    ];
    for (const url of attacks) assert.equal(model.safeHref(url), null, url);
    assert.equal(model.safeHref("https://github.com/aninim/board/pull/9"), "https://github.com/aninim/board/pull/9");
    assert.match(model.safeHref("https://cursor.com/agents/bc-1"), /^https:\/\/cursor\.com\/agents\/bc-1$/);
    const exported = JSON.stringify(model.exportPack(model.projectSnapshots([{
      nodes: [row({ name: '<script>alert(1)</script>', agent_url: "javascript:alert(1)", pr_url: "https://github.com/aninim/board/pull/9" })]
    }])));
    assert.equal(exported.includes("javascript:"), false);
    assert.match(exported, /&lt;script&gt;|<script>alert\(1\)<\/script>/);
    assert.equal(exported.includes("innerHTML"), false);
  });
});

describe("view semantics", () => {
  const now = Date.parse("2026-11-07T10:13:00+08:00");

  it("does not treat unknown as zero and does not sum bot shares", () => {
    const bot = row({ id: "inv-B2", source_id: "B2", kind: "bot_total", owner: "Zaphod", usage: { value: "29% total", scope: "share of all Grok Bot usage, 7d window Oct31–Nov7 UTC", additive: false }, running_observed: "yes (this chat)" });
    const child = row({ id: "inv-B2a", source_id: "B2a", owner: "Zaphod", usage: { value: "~1%", scope: "share of all Grok Bot usage, 7d window Oct31–Nov7 UTC", additive: false } });
    const unknown = row({ id: "inv-A1", source_id: "A1", running_observed: "n/a", usage: { value: "unmeasured", scope: "share of all Grok Bot usage, 7d window Oct31–Nov7 UTC", additive: false }, last_run_observed: null });
    const view = model.present(packFrom([bot, child, unknown]), now);
    assert.equal(view.chips.length, 1);
    assert.equal(view.chips[0].children.length, 1);
    assert.equal(view.chips[0].record.usageText, "29% total");
    assert.equal(view.chips[0].children[0].usageText, "~1%");
    assert.equal(JSON.stringify(view).includes('"totalUsage"'), false);
    const idleUnknown = view.rows.find((item) => item.id === "inv-A1");
    assert.equal(idleUnknown.status, "unknown");
    assert.equal(idleUnknown.usageText, "unknown");
    assert.equal(idleUnknown.observed, "unknown");
    assert.equal(String(idleUnknown.usageText).includes("0"), false);
  });

  it("marks evidence stale only after seven days and leaves missing dates unknown", () => {
    const record = model.recordFromRow(row());
    const at = Date.parse(record.evidence.snapshot_at);
    assert.equal(model.ageOf(record.evidence.snapshot_at, at + WEEK).stale, false);
    assert.equal(model.ageOf(record.evidence.snapshot_at, at + WEEK + 1).stale, true);
    assert.deepEqual(model.ageOf(null, at), { label: "unknown", stale: false });
    assert.equal(model.ageOf("Nov7", at).label, "unknown");
    const view = model.present(packFrom([row()]), at + WEEK + 1);
    assert.equal(view.rows[0].stale, true);
    assert.match(view.rows[0].ageLabel, / day/);
  });

  it("puts bot children on the chip and agents on one Cursor cloud tile", () => {
    const rows = [
      row({ id: "inv-B1", source_id: "B1", kind: "bot_total", owner: "DevOps bot" }),
      row({ id: "inv-B2", source_id: "B2", kind: "bot_total", owner: "Zaphod" }),
      row({ id: "inv-B2a", source_id: "B2a", kind: "node", owner: "Zaphod" }),
      row({ id: "inv-B10", source_id: "B10", kind: "bot_total", owner: "My Finance" }),
      row({ id: "inv-A1", source_id: "A1", kind: "node", owner: "Asi" }),
      row({ id: "inv-X6", source_id: "X6", kind: "node", owner: "Cursor cloud", running_observed: "none running" }),
      row({ id: "agent-1", source_id: "bc-1", kind: "cloud_agent", owner: "Cursor cloud", state_observed: "finished", repo: "aninim/board" })
    ];
    const view = model.present(packFrom(rows), now);
    assert.equal(view.chips.length, 3);
    assert.equal(view.chips.find((chip) => chip.record.source_id === "B2").children.length, 1);
    assert.equal(view.chips.find((chip) => chip.record.source_id === "B1").children.length, 0);
    const cursor = view.tiles.find((tile) => tile.id === "Cursor cloud");
    assert.deepEqual(cursor.records.map((item) => item.id).sort(), ["agent-1", "inv-X6"]);
    assert.equal(view.tiles.some((tile) => tile.id === "Zaphod"), false);
    assert.equal(view.tiles.some((tile) => tile.id === "unassigned"), false);
    const seen = new Set();
    view.chips.forEach((chip) => {
      seen.add(chip.record.id);
      chip.children.forEach((child) => seen.add(child.id));
    });
    view.tiles.forEach((tile) => tile.records.forEach((item) => seen.add(item.id)));
    assert.equal(seen.size, rows.length);
  });

  it("keeps finished agents out of a live claim and offline distinct from idle", () => {
    const finished = model.recordFromRow(row({ id: "agent-1", source_id: "bc-1", kind: "cloud_agent", state_observed: "finished", running_observed: null }));
    assert.equal(model.statusOf(finished), "idle");
    assert.equal(model.statusWord(finished), "finished");
    const offline = model.recordFromRow(row({ running_observed: "offline since Nov1" }));
    assert.equal(model.statusOf(offline), "offline");
    const dashed = model.recordFromRow(row({ running_observed: "-" }));
    assert.equal(model.statusOf(dashed), "unknown");
  });
});

describe("importer", () => {
  function seedRoot() {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "devops-registry-"));
    const folder = path.join(root, "snapshots", "2026-11-07");
    fs.mkdirSync(folder, { recursive: true });
    const nodes = {
      meta: { schema_version: 1 },
      nodes: [
        row({ id: "inv-B2", source_id: "B2", kind: "bot_total", owner: "Zaphod", running_observed: "yes (this chat)", usage: { value: "29% total", scope: "share of all Grok Bot usage, 7d window Oct31–Nov7 UTC", additive: false } }),
        row({ id: "inv-B2a", source_id: "B2a", owner: "Zaphod", name: "<img src=x onerror=alert(1)>" })
      ]
    };
    const agents = {
      meta: { schema_version: 1 },
      nodes: [row({ id: "agent-1", source_id: "bc-1", kind: "cloud_agent", owner: "Cursor cloud", state_observed: "finished", pr_url: "javascript:alert(1)", agent_url: "https://cursor.com/agents/bc-1" })]
    };
    fs.writeFileSync(path.join(folder, "nodes.snapshot.json"), JSON.stringify(nodes) + "\n");
    fs.writeFileSync(path.join(folder, "cloud-agents.snapshot.json"), JSON.stringify(agents) + "\n");
    const event = '{"event_id":"seed-fixture","at":"2026-11-07T09:43:00+08:00","type":"snapshot_imported","subject":"inventory","count":2,"source":"fixture"}\n';
    fs.writeFileSync(path.join(folder, "events.seed.jsonl"), event);
    const sums = ["nodes.snapshot.json", "cloud-agents.snapshot.json", "events.seed.jsonl"].map((name) => {
      const hash = crypto.createHash("sha256").update(fs.readFileSync(path.join(folder, name))).digest("hex");
      return hash + "  " + name;
    }).join("\n") + "\n";
    fs.writeFileSync(path.join(folder, "SHA256SUMS"), sums);
    return root;
  }

  it("imports twice without duplicate events and appends without rewriting the prefix", () => {
    const root = seedRoot();
    const exportFile = path.join(root, "export.json");
    const first = importer.main(["--root", root, "--export", exportFile]);
    const registry = fs.readFileSync(path.join(root, "registry.json"));
    const log = fs.readFileSync(path.join(root, "events", "log.jsonl"));
    const exported = fs.readFileSync(exportFile);
    importer.main(["--root", root, "--export", exportFile]);
    assert.deepEqual(fs.readFileSync(path.join(root, "registry.json")), registry);
    assert.deepEqual(fs.readFileSync(path.join(root, "events", "log.jsonl")), log);
    assert.deepEqual(fs.readFileSync(exportFile), exported);
    assert.equal(log.toString("utf8").trim().split("\n").length, 1);
    const source = path.join(root, "change.json");
    fs.writeFileSync(source, JSON.stringify({
      type: "change",
      subject: "T-new",
      source: "fixture",
      snapshot_at: "2026-11-07T10:10:00+08:00",
      record: row({ id: "inv-new", source_id: "T-new", name: "added" })
    }));
    importer.main(["--root", root, "--source", source, "--export", exportFile]);
    const next = fs.readFileSync(path.join(root, "events", "log.jsonl"), "utf8");
    assert.equal(next.startsWith(log.toString("utf8")), true);
    assert.equal(next.trim().split("\n").length, 2);
    importer.main(["--root", root, "--source", source, "--export", exportFile]);
    assert.equal(fs.readFileSync(path.join(root, "events", "log.jsonl"), "utf8"), next);
    const body = fs.readFileSync(exportFile, "utf8");
    assert.equal(body.includes("javascript:"), false);
    assert.equal(body.includes("https://cursor.com/agents/bc-1"), true);
    assert.equal(body.includes("balance_ils"), false);
    const parsed = JSON.parse(body);
    const keys = new Set(model.EXPORT_KEYS);
    for (const record of parsed.records) {
      for (const key of Object.keys(record)) assert.equal(keys.has(key), true, key);
      assert.equal(JSON.stringify(record).includes("@"), false);
    }
    assert.equal(parsed.records.length, first.records.length + 1);
    assert.equal(first.label, "last observed snapshots, not a live feed");
  });

  it("derives event identity from content and ignores a caller event id", () => {
    const root = seedRoot();
    const exportFile = path.join(root, "export.json");
    importer.main(["--root", root, "--export", exportFile]);
    const source = path.join(root, "change.json");
    const body = {
      type: "change",
      subject: "T-new",
      source: "fixture",
      snapshot_at: "2026-11-07T10:10:00+08:00",
      event_id: "caller-chosen",
      record: row({ id: "inv-new", source_id: "T-new", name: "added" })
    };
    fs.writeFileSync(source, JSON.stringify(body));
    importer.main(["--root", root, "--source", source, "--export", exportFile]);
    const log = fs.readFileSync(path.join(root, "events", "log.jsonl"), "utf8");
    assert.equal(log.includes("caller-chosen"), false);
    assert.match(log, /"event_id":"[a-f0-9]{64}"/);
    const lines = log.trim().split("\n").length;
    body.event_id = "different-caller-id";
    body.record = row({ id: "inv-other", source_id: "T-other", name: "replacement" });
    fs.writeFileSync(source, JSON.stringify(body));
    importer.main(["--root", root, "--source", source, "--export", exportFile]);
    const again = fs.readFileSync(path.join(root, "events", "log.jsonl"), "utf8");
    assert.equal(again, log);
    assert.equal(again.trim().split("\n").length, lines);
    const exported = fs.readFileSync(exportFile, "utf8");
    assert.equal(exported.includes("inv-new"), true);
    assert.equal(exported.includes("inv-other"), false);
  });

  it("refuses a snapshot folder with no checksum manifest or an extra json", () => {
    const bare = seedRoot();
    fs.unlinkSync(path.join(bare, "snapshots", "2026-11-07", "SHA256SUMS"));
    assert.throws(() => importer.main(["--root", bare, "--export", path.join(bare, "export.json")]), /manifest/);
    const extra = seedRoot();
    fs.writeFileSync(path.join(extra, "snapshots", "2026-11-07", "extra.json"), "{\"nodes\":[]}\n");
    assert.throws(() => importer.main(["--root", extra, "--export", path.join(extra, "export.json")]), /missing from checksum manifest/);
  });

  it("refuses a tampered snapshot and a source with no observation time", () => {
    const root = seedRoot();
    const file = path.join(root, "snapshots", "2026-11-07", "nodes.snapshot.json");
    fs.appendFileSync(file, " ");
    assert.throws(() => importer.main(["--root", root, "--export", path.join(root, "export.json")]), /checksum/);
    assert.throws(() => importer.changeEventLine({ type: "change", subject: "x", source: "y", record: row() }), /snapshot_at/);
  });

  function runCli(args) {
    const result = spawnSync(process.execPath, [path.join(repoRoot, "ops", "registry", "import.js"), ...args], { encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    return result;
  }

  function runCliFail(args) {
    const result = spawnSync(process.execPath, [path.join(repoRoot, "ops", "registry", "import.js"), ...args], { encoding: "utf8" });
    assert.notEqual(result.status, 0);
    return result;
  }

  function recordNamed(file, id) {
    return JSON.parse(fs.readFileSync(file, "utf8")).records.find((record) => record.id === id);
  }

  it("keeps a source snapshot across a second process and a rebuild of derived files", () => {
    const root = seedRoot();
    const exportFile = path.join(root, "export.json");
    const source = path.join(root, "follow.json");
    fs.writeFileSync(source, JSON.stringify({
      type: "snapshot",
      subject: "inventory",
      source: "follow-up",
      snapshot_at: "2026-11-08T09:43:00+08:00",
      nodes: [row({ id: "inv-new", source_id: "T-new", name: "persisted-row" })]
    }));
    runCli(["--root", root, "--source", source, "--export", exportFile]);
    const log = fs.readFileSync(path.join(root, "events", "log.jsonl"), "utf8");
    assert.equal(recordNamed(path.join(root, "registry.json"), "inv-new").name, "persisted-row");
    const storedEvent = JSON.parse(log.trim().split("\n").pop());
    assert.equal(storedEvent.count, 1);
    assert.equal(storedEvent.record, undefined);
    assert.equal(storedEvent.nodes, undefined);
    const folder = path.join(root, "sources", storedEvent.event_id);
    const body = fs.readFileSync(path.join(folder, "snapshot.json"));
    const hash = crypto.createHash("sha256").update(body).digest("hex");
    assert.equal(fs.readFileSync(path.join(folder, "SHA256SUMS"), "utf8").startsWith(hash + "  snapshot.json"), true);
    runCli(["--root", root, "--export", exportFile]);
    assert.equal(fs.readFileSync(path.join(root, "events", "log.jsonl"), "utf8"), log);
    fs.rmSync(path.join(root, "registry.json"));
    fs.rmSync(exportFile);
    runCli(["--root", root, "--export", exportFile]);
    assert.equal(recordNamed(exportFile, "inv-new").name, "persisted-row");
    assert.equal(fs.readFileSync(path.join(root, "events", "log.jsonl"), "utf8"), log);
    const exported = JSON.parse(fs.readFileSync(exportFile, "utf8"));
    for (const event of exported.events) {
      assert.equal(event.record, undefined);
      assert.equal(Object.keys(event).every((key) => model.EVENT_KEYS.includes(key)), true);
    }
    const replacement = path.join(root, "follow-again.json");
    fs.writeFileSync(replacement, JSON.stringify({
      type: "snapshot",
      subject: "inventory",
      source: "follow-up",
      snapshot_at: "2026-11-08T09:43:00+08:00",
      nodes: [row({ id: "inv-other", source_id: "T-other", name: "replacement" })]
    }));
    runCli(["--root", root, "--source", replacement, "--export", exportFile]);
    assert.equal(fs.readFileSync(path.join(root, "events", "log.jsonl"), "utf8"), log);
    assert.equal(recordNamed(exportFile, "inv-new").name, "persisted-row");
    assert.equal(recordNamed(exportFile, "inv-other"), undefined);
  });

  it("orders a change, a later snapshot, and a reversal by evidence time", () => {
    const root = seedRoot();
    const exportFile = path.join(root, "export.json");
    runCli(["--root", root, "--export", exportFile]);
    fs.writeFileSync(path.join(root, "change.json"), JSON.stringify({
      type: "change",
      subject: "T1",
      source: "fixture",
      snapshot_at: "2026-11-08T09:43:00+08:00",
      record: row({ name: "from-change", evidence: { source: "fixture", snapshot_at: "2026-11-08T09:43:00+08:00", freshness: "snapshot, not live" } })
    }));
    runCli(["--root", root, "--source", path.join(root, "change.json"), "--export", exportFile]);
    fs.writeFileSync(path.join(root, "later.json"), JSON.stringify({
      type: "snapshot",
      subject: "inventory",
      source: "follow-up",
      snapshot_at: "2026-11-09T09:43:00+08:00",
      nodes: [row({ name: "from-snapshot", evidence: { source: "fixture", snapshot_at: "2026-11-09T09:43:00+08:00", freshness: "snapshot, not live" } })]
    }));
    runCli(["--root", root, "--source", path.join(root, "later.json"), "--export", exportFile]);
    assert.equal(recordNamed(exportFile, "inv-T1").name, "from-snapshot");
    const log = fs.readFileSync(path.join(root, "events", "log.jsonl"), "utf8");
    fs.rmSync(path.join(root, "registry.json"));
    fs.rmSync(exportFile);
    runCli(["--root", root, "--export", exportFile]);
    assert.equal(recordNamed(exportFile, "inv-T1").name, "from-snapshot");
    assert.equal(fs.readFileSync(path.join(root, "events", "log.jsonl"), "utf8"), log);
    const restored = row({ name: "restored" });
    delete restored.evidence.snapshot_at;
    fs.writeFileSync(path.join(root, "reversal.json"), JSON.stringify({
      type: "reversal",
      subject: "T1",
      source: "restore",
      snapshot_at: "2026-11-10T09:43:00+08:00",
      record: restored
    }));
    runCli(["--root", root, "--source", path.join(root, "reversal.json"), "--export", exportFile]);
    const after = recordNamed(exportFile, "inv-T1");
    assert.equal(after.name, "restored");
    assert.equal(after.evidence.snapshot_at, "2026-11-10T09:43:00+08:00");
    const logAfter = fs.readFileSync(path.join(root, "events", "log.jsonl"), "utf8");
    assert.equal(logAfter.startsWith(log), true);
    assert.equal(logAfter.trim().split("\n").length, log.trim().split("\n").length + 1);
    runCli(["--root", root, "--export", exportFile]);
    assert.equal(fs.readFileSync(path.join(root, "events", "log.jsonl"), "utf8"), logAfter);
    assert.equal(recordNamed(exportFile, "inv-T1").name, "restored");
    const exported = JSON.parse(fs.readFileSync(exportFile, "utf8"));
    assert.equal(exported.events.some((event) => event.record), false);
    assert.equal(logAfter.includes("\"record\""), true);
  });

  it("keeps a newer change when an older snapshot arrives after it", () => {
    const root = seedRoot();
    const exportFile = path.join(root, "export.json");
    fs.writeFileSync(path.join(root, "change.json"), JSON.stringify({
      type: "change",
      subject: "T1",
      source: "fixture",
      snapshot_at: "2026-11-09T09:43:00+08:00",
      record: row({ name: "from-change", evidence: { source: "fixture", snapshot_at: "2026-11-09T09:43:00+08:00", freshness: "snapshot, not live" } })
    }));
    runCli(["--root", root, "--source", path.join(root, "change.json"), "--export", exportFile]);
    fs.writeFileSync(path.join(root, "older.json"), JSON.stringify({
      type: "snapshot",
      subject: "inventory",
      source: "follow-up",
      snapshot_at: "2026-11-08T09:43:00+08:00",
      nodes: [row({ name: "from-snapshot", evidence: { source: "fixture", snapshot_at: "2026-11-08T09:43:00+08:00", freshness: "snapshot, not live" } })]
    }));
    runCli(["--root", root, "--source", path.join(root, "older.json"), "--export", exportFile]);
    assert.equal(recordNamed(exportFile, "inv-T1").name, "from-change");
    const log = fs.readFileSync(path.join(root, "events", "log.jsonl"), "utf8");
    fs.rmSync(path.join(root, "registry.json"));
    runCli(["--root", root, "--export", exportFile]);
    assert.equal(recordNamed(exportFile, "inv-T1").name, "from-change");
    assert.equal(fs.readFileSync(path.join(root, "events", "log.jsonl"), "utf8"), log);
  });

  it("inherits a missing change time and keeps an explicit record time", () => {
    const root = seedRoot();
    const exportFile = path.join(root, "export.json");
    const bare = row({ id: "inv-bare", source_id: "T-bare", name: "bare" });
    delete bare.evidence.snapshot_at;
    fs.writeFileSync(path.join(root, "change.json"), JSON.stringify({
      type: "change",
      subject: "T-bare",
      source: "fixture",
      snapshot_at: "2026-11-01T09:43:00+08:00",
      record: bare
    }));
    runCli(["--root", root, "--source", path.join(root, "change.json"), "--export", exportFile]);
    const pack = JSON.parse(fs.readFileSync(exportFile, "utf8"));
    const stored = pack.records.find((record) => record.id === "inv-bare");
    assert.equal(stored.evidence.snapshot_at, "2026-11-01T09:43:00+08:00");
    const view = model.present(pack, Date.parse("2026-11-09T09:43:00+08:00"));
    const shown = view.rows.find((record) => record.id === "inv-bare");
    assert.equal(shown.snapshotAt, "2026-11-01T09:43:00+08:00");
    assert.notEqual(shown.ageLabel, "unknown");
    assert.equal(shown.stale, true);
    fs.writeFileSync(path.join(root, "change.json"), JSON.stringify({
      type: "change",
      subject: "T-explicit",
      source: "fixture",
      snapshot_at: "2026-11-02T09:43:00+08:00",
      record: row({
        id: "inv-explicit",
        source_id: "T-explicit",
        name: "explicit",
        evidence: { source: "fixture", snapshot_at: "2026-11-07T09:43:00+08:00", freshness: "snapshot, not live" }
      })
    }));
    runCli(["--root", root, "--source", path.join(root, "change.json"), "--export", exportFile]);
    assert.equal(recordNamed(exportFile, "inv-explicit").evidence.snapshot_at, "2026-11-07T09:43:00+08:00");
  });

  function baseRoot() {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "devops-registry-"));
    const folder = path.join(root, "snapshots", "2026-11-07");
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(path.join(folder, "nodes.snapshot.json"), JSON.stringify({ nodes: [row({ name: "base" })] }) + "\n");
    fs.writeFileSync(path.join(folder, "events.seed.jsonl"), "{\"event_id\":\"seed-base\",\"at\":\"2026-11-07T09:43:00+08:00\",\"type\":\"snapshot_imported\",\"subject\":\"inventory\",\"count\":1,\"source\":\"fixture\"}\n");
    const sums = ["nodes.snapshot.json", "events.seed.jsonl"].map((name) => {
      const hash = crypto.createHash("sha256").update(fs.readFileSync(path.join(folder, name))).digest("hex");
      return hash + "  " + name;
    }).join("\n") + "\n";
    fs.writeFileSync(path.join(folder, "SHA256SUMS"), sums);
    return root;
  }

  function canonicalBytes(root, exportFile) {
    const logPath = path.join(root, "events", "log.jsonl");
    const registryPath = path.join(root, "registry.json");
    return {
      log: fs.existsSync(logPath) ? fs.readFileSync(logPath) : null,
      registry: fs.existsSync(registryPath) ? fs.readFileSync(registryPath) : null,
      exported: fs.existsSync(exportFile) ? fs.readFileSync(exportFile) : null,
      sources: fs.existsSync(path.join(root, "sources")) ? fs.readdirSync(path.join(root, "sources")).sort() : []
    };
  }

  function conflictSource(type, conflict) {
    const sameTime = "2026-11-07T09:43:00+08:00";
    const later = "2026-11-08T09:43:00+08:00";
    const when = conflict === "kind" ? later : sameTime;
    return {
      type: type,
      subject: "T1",
      source: "restore",
      snapshot_at: when,
      record: row({
        name: "other",
        kind: conflict === "kind" ? "bot_total" : "node",
        evidence: { source: "fixture", snapshot_at: when, freshness: "snapshot, not live" }
      })
    };
  }

  it("leaves history unchanged when a change or reversal conflicts", () => {
    for (const type of ["change", "reversal"]) {
      for (const conflict of ["time", "kind"]) {
        for (const seeded of [false, true]) {
          const root = baseRoot();
          const exportFile = path.join(root, "export.json");
          if (seeded) runCli(["--root", root, "--export", exportFile]);
          const before = canonicalBytes(root, exportFile);
          const source = path.join(root, type + "-" + conflict + ".json");
          fs.writeFileSync(source, JSON.stringify(conflictSource(type, conflict)));
          const failed = runCliFail(["--root", root, "--source", source, "--export", exportFile]);
          assert.match(failed.stderr, conflict === "time" ? /ambiguous snapshot time for inv-T1/ : /conflicting kind for inv-T1/);
          assert.deepEqual(canonicalBytes(root, exportFile), before);
          fs.rmSync(path.join(root, "registry.json"), { force: true });
          fs.rmSync(exportFile, { force: true });
          runCli(["--root", root, "--export", exportFile]);
          assert.equal(recordNamed(exportFile, "inv-T1").name, "base");
          const recovered = canonicalBytes(root, exportFile).log;
          const recoveredText = recovered ? recovered.toString("utf8") : "";
          assert.equal(recoveredText.includes("\"name\":\"other\""), false);
          if (before.log) assert.deepEqual(recovered, before.log);
          else assert.equal(recoveredText.trim().split("\n").filter(Boolean).length, 1);
        }
      }
    }
  });

  it("replays a valid change after a rejected reversal and stays idempotent", () => {
    const root = baseRoot();
    const exportFile = path.join(root, "export.json");
    runCli(["--root", root, "--export", exportFile]);
    fs.writeFileSync(path.join(root, "bad.json"), JSON.stringify(conflictSource("reversal", "time")));
    runCliFail(["--root", root, "--source", path.join(root, "bad.json"), "--export", exportFile]);
    fs.writeFileSync(path.join(root, "good.json"), JSON.stringify({
      type: "change",
      subject: "T1",
      source: "fixture",
      snapshot_at: "2026-11-08T09:43:00+08:00",
      record: row({
        name: "updated",
        evidence: { source: "fixture", snapshot_at: "2026-11-08T09:43:00+08:00", freshness: "snapshot, not live" }
      })
    }));
    runCli(["--root", root, "--source", path.join(root, "good.json"), "--export", exportFile]);
    const log = fs.readFileSync(path.join(root, "events", "log.jsonl"));
    assert.equal(recordNamed(exportFile, "inv-T1").name, "updated");
    const lines = log.toString("utf8").trim().split("\n").length;
    runCli(["--root", root, "--source", path.join(root, "good.json"), "--export", exportFile]);
    assert.deepEqual(fs.readFileSync(path.join(root, "events", "log.jsonl")), log);
    fs.rmSync(path.join(root, "registry.json"));
    fs.rmSync(exportFile);
    runCli(["--root", root, "--export", exportFile]);
    assert.equal(recordNamed(exportFile, "inv-T1").name, "updated");
    assert.equal(fs.readFileSync(path.join(root, "events", "log.jsonl"), "utf8").trim().split("\n").length, lines);
  });

  it("does not append history when a snapshot directory cannot be saved", () => {
    const root = baseRoot();
    const exportFile = path.join(root, "export.json");
    runCli(["--root", root, "--export", exportFile]);
    const before = canonicalBytes(root, exportFile);
    const identity = {
      type: "snapshot",
      subject: "inventory",
      source: "follow-up",
      snapshot_at: "2026-11-08T09:43:00+08:00"
    };
    const eventId = model.contentEventId(identity);
    fs.mkdirSync(path.join(root, "sources"));
    fs.writeFileSync(path.join(root, "sources", eventId), "blocked\n");
    fs.writeFileSync(path.join(root, "snap.json"), JSON.stringify(Object.assign({}, identity, {
      nodes: [row({ id: "inv-new", source_id: "T-new", name: "persisted-row" })]
    })));
    runCliFail(["--root", root, "--source", path.join(root, "snap.json"), "--export", exportFile]);
    assert.deepEqual(canonicalBytes(root, exportFile).log, before.log);
    assert.deepEqual(canonicalBytes(root, exportFile).registry, before.registry);
    assert.equal(fs.existsSync(path.join(root, ".source-stage-" + eventId)), false);
    assert.equal(fs.readFileSync(path.join(root, "sources", eventId), "utf8"), "blocked\n");
    fs.rmSync(path.join(root, "registry.json"));
    fs.rmSync(exportFile);
    runCli(["--root", root, "--export", exportFile]);
    assert.equal(recordNamed(exportFile, "inv-new"), undefined);
    assert.equal(recordNamed(exportFile, "inv-T1").name, "base");
    assert.deepEqual(fs.readFileSync(path.join(root, "events", "log.jsonl")), before.log);
  });
});

describe("snapshot history", () => {
  function dated(iso, extra) {
    const record = row(extra);
    record.evidence = { source: "fixture", snapshot_at: iso, freshness: "snapshot, not live" };
    return record;
  }

  it("keeps the newer repeated id in either arrival order", () => {
    const older = { nodes: [dated("2026-11-07T09:43:00+08:00", { name: "older" })] };
    const newer = { nodes: [dated("2026-11-08T09:43:00+08:00", { name: "newer" })] };
    assert.equal(model.projectSnapshots([older, newer])[0].name, "newer");
    assert.equal(model.projectSnapshots([newer, older])[0].name, "newer");
    assert.equal(model.projectSnapshots([older, newer]).length, 1);
  });

  it("refuses equal timestamps, a kind change, and a duplicate inside one file", () => {
    const one = { nodes: [dated("2026-11-07T09:43:00+08:00", { name: "one" })] };
    const two = { nodes: [dated("2026-11-07T09:43:00+08:00", { name: "two" })] };
    assert.throws(() => model.projectSnapshots([one, two]), /ambiguous snapshot time/);
    assert.equal(model.projectSnapshots([one, { nodes: [dated("2026-11-07T09:43:00+08:00", { name: "one" })] }]).length, 1);
    const otherKind = { nodes: [dated("2026-11-08T09:43:00+08:00", { name: "newer", kind: "bot_total" })] };
    assert.throws(() => model.projectSnapshots([one, otherKind]), /conflicting kind/);
    assert.throws(() => model.projectSnapshots([{ nodes: [dated("2026-11-07T09:43:00+08:00"), dated("2026-11-08T09:43:00+08:00")] }]), /duplicate id/);
  });
});

describe("committed evidence", () => {
  const ready = fs.existsSync(path.join(snapDir, "nodes.snapshot.json"));

  it("matches the snapshot checksums and keeps every source id", () => {
    if (!ready) return;
    const sums = fs.readFileSync(path.join(snapDir, "SHA256SUMS"), "utf8").trim().split("\n");
    assert.equal(sums.length >= 3, true);
    for (const line of sums) {
      const match = /^([a-f0-9]{64})  (.+)$/.exec(line);
      assert.ok(match, line);
      const hash = crypto.createHash("sha256").update(fs.readFileSync(path.join(snapDir, match[2]))).digest("hex");
      assert.equal(hash, match[1], match[2]);
    }
    const nodes = JSON.parse(fs.readFileSync(path.join(snapDir, "nodes.snapshot.json"), "utf8"));
    const agents = JSON.parse(fs.readFileSync(path.join(snapDir, "cloud-agents.snapshot.json"), "utf8"));
    assert.equal(nodes.nodes.length, 40);
    assert.equal(agents.nodes.length, 88);
    const exportPath = path.join(__dirname, "..", "private", "data", "devops.json");
    const pack = JSON.parse(fs.readFileSync(exportPath, "utf8"));
    assert.equal(pack.records.length, 128);
    const view = model.present(pack, Date.parse("2026-11-07T10:13:00+08:00"));
    assert.equal(view.counts.inventory, 40);
    assert.equal(view.counts.agents, 88);
    assert.equal(view.counts.bot_totals, 13);
    assert.equal(view.chips.length, 13);
    assert.equal(view.tiles.length, 6);
    assert.equal(view.tiles.find((tile) => tile.id === "Cursor cloud").records.filter((row) => row.kind === "cloud_agent").length, 88);
    assert.equal(view.rows.some((row) => row.stale), false);
    const seen = new Set();
    view.chips.forEach((chip) => {
      assert.equal(seen.has(chip.record.id), false);
      seen.add(chip.record.id);
      chip.children.forEach((child) => {
        assert.equal(seen.has(child.id), false);
        seen.add(child.id);
      });
    });
    view.tiles.forEach((tile) => tile.records.forEach((row) => {
      assert.equal(seen.has(row.id), false);
      seen.add(row.id);
    }));
    assert.equal(seen.size, 128);
    const text = JSON.stringify(pack);
    assert.equal(/\b(?:\d{1,3}\.){3}\d{1,3}\b/.test(text), false);
    assert.equal(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/.test(text), false);
    assert.equal(text.includes("/home/"), false);
    assert.equal(text.includes("LIVE"), false);
  });
});

describe("devops routes", () => {
  async function start() {
    const gate = createGate({ password: FIXTURE_PASSWORD });
    const server = http.createServer(gate);
    servers.push(server);
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    return {
      request(urlPath, headers) {
        return new Promise((resolve, reject) => {
          const req = http.request({
            host: "127.0.0.1",
            port: server.address().port,
            path: urlPath,
            headers: headers || {}
          }, (res) => {
            const chunks = [];
            res.on("data", (chunk) => chunks.push(chunk));
            res.on("end", () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString("utf8") }));
          });
          req.on("error", reject);
          req.end();
        });
      }
    };
  }

  it("requires a session for the tab bundle and the export, and does not serve raw registry bytes", async () => {
    const server = await start();
    for (const urlPath of ["/devops.js", "/devops-model.js", "/data/devops.json", "/ops/registry/registry.json"]) {
      const res = await server.request(urlPath);
      assert.equal(res.status, 401, urlPath);
      assert.equal(res.body.includes("inv-B1"), false);
      assert.equal(res.body.includes("snapshot_imported"), false);
    }
    const cookie = "__session=" + mintToken(FIXTURE_PASSWORD, Date.now() + 60000);
    const raw = await server.request("/ops/registry/registry.json", { cookie: cookie });
    assert.equal(raw.status, 404);
    assert.equal(raw.body, "Not found\n");
    const escape = await server.request("/../ops/registry/snapshots/2026-11-07/nodes.snapshot.json", { cookie: cookie });
    assert.notEqual(escape.status, 200);
    assert.equal(escape.body.includes("bot_total"), false);
    const page = await server.request("/devops.js", { cookie: cookie });
    assert.equal(page.status, 200);
    assert.equal(page.body.includes("innerHTML"), false);
    assert.match(page.body, /textContent/);
    assert.match(page.body, /next run /);
    assert.match(page.body, /evidence age /);
  });
});

describe("existing hub", () => {
  it("keeps the DevOps tab after Zaphod and leaves the other tabs in place", () => {
    const html = fs.readFileSync(path.join(__dirname, "..", "private", "index.html"), "utf8");
    const order = ["tab-board", "tab-workflows", "tab-zaphod", "tab-devops", "tab-finance", "tab-meitav"];
    let at = -1;
    for (const id of order) {
      const next = html.indexOf('id="' + id + '"');
      assert.ok(next > at, id);
      at = next;
    }
    assert.match(html, /data-devops-root/);
    assert.match(html, /devops-model\.js/);
    assert.doesNotMatch(html, /data-tab="more"/);
  });
});
