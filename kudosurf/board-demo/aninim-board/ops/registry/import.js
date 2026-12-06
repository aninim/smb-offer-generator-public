#!/usr/bin/env node
/* Zero-model registry importer. Rebuilds the projection from snapshot files,
   persisted --source snapshots, and change/reversal events. Appends unseen
   events. Observation times come from the evidence files. */

"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const model = require("./schema");

const DEFAULT_ROOT = __dirname;

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function snapshotFiles(root) {
  const dir = path.join(root, "snapshots");
  if (!fs.existsSync(dir)) return [];
  const found = [];
  for (const day of fs.readdirSync(dir).sort()) {
    const folder = path.join(dir, day);
    if (!fs.statSync(folder).isDirectory()) continue;
    verifyChecksums(folder);
    const preferred = ["nodes.snapshot.json", "cloud-agents.snapshot.json"];
    const names = fs.readdirSync(folder).filter((name) => name.endsWith(".json"));
    names.sort((a, b) => {
      const ia = preferred.indexOf(a);
      const ib = preferred.indexOf(b);
      if (ia === -1 && ib === -1) return a < b ? -1 : 1;
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
    for (const name of names) {
      const doc = readJson(path.join(folder, name));
      if (doc && Array.isArray(doc.nodes)) found.push(doc);
    }
  }
  return found;
}

function verifyChecksums(folder) {
  const evidence = fs.readdirSync(folder).filter((name) => name.endsWith(".json") || name.endsWith(".jsonl"));
  if (!evidence.length) return;
  const sums = path.join(folder, "SHA256SUMS");
  if (!fs.existsSync(sums)) throw new Error("snapshot checksum manifest missing");
  const listed = new Map();
  for (const line of fs.readFileSync(sums, "utf8").split("\n").filter(Boolean)) {
    const match = /^([a-f0-9]{64})  (.+)$/.exec(line);
    if (!match) throw new Error("bad checksum line");
    if (listed.has(match[2])) throw new Error("duplicate checksum entry " + match[2]);
    listed.set(match[2], match[1]);
  }
  for (const name of evidence) {
    if (!listed.has(name)) throw new Error("snapshot file missing from checksum manifest " + name);
  }
  for (const [name, hash] of listed) {
    const file = path.join(folder, name);
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) throw new Error("checksum listed missing file " + name);
    const actual = crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
    if (actual !== hash) throw new Error("checksum mismatch " + name);
  }
}

function seedEvents(root) {
  const dir = path.join(root, "snapshots");
  const events = [];
  if (!fs.existsSync(dir)) return events;
  for (const day of fs.readdirSync(dir).sort()) {
    const file = path.join(dir, day, "events.seed.jsonl");
    if (!fs.existsSync(file)) continue;
    for (const line of fs.readFileSync(file, "utf8").split("\n")) {
      if (!line) continue;
      events.push(line);
    }
  }
  return events;
}

function readLog(file) {
  if (!fs.existsSync(file)) return "";
  const text = fs.readFileSync(file, "utf8");
  return text.endsWith("\n") || text === "" ? text : text + "\n";
}

function eventIdOf(line) {
  const parsed = JSON.parse(line);
  if (!parsed.event_id || typeof parsed.event_id !== "string") throw new Error("event missing event_id");
  return parsed.event_id;
}

function contentIdentity(event) {
  if (!event || typeof event.snapshot_at !== "string" || !event.snapshot_at) return null;
  if (typeof event.type !== "string" || typeof event.subject !== "string" || typeof event.source !== "string") return null;
  return model.contentEventId(event);
}

function stageLog(logPath, lines) {
  const prefix = readLog(logPath);
  const seen = new Set();
  const seenContent = new Set();
  if (prefix) {
    for (const line of prefix.split("\n")) {
      if (!line) continue;
      const parsed = JSON.parse(line);
      seen.add(eventIdOf(line));
      const content = contentIdentity(parsed);
      if (content) seenContent.add(content);
    }
  }
  let extra = "";
  for (const line of lines) {
    const parsed = JSON.parse(line);
    const id = eventIdOf(line);
    const content = contentIdentity(parsed);
    if (seen.has(id) || (content && seenContent.has(content))) continue;
    extra += line.endsWith("\n") ? line : line + "\n";
    seen.add(id);
    if (content) seenContent.add(content);
  }
  const text = prefix + extra;
  if (!text.startsWith(prefix)) throw new Error("log prefix was not preserved");
  return { extra: extra, text: text };
}

function commitLog(logPath, staged) {
  if (!staged.extra) return { changed: false, text: staged.text };
  fs.mkdirSync(path.dirname(logPath), { recursive: true });
  const tmp = logPath + ".tmp";
  fs.writeFileSync(tmp, staged.text);
  fs.renameSync(tmp, logPath);
  return { changed: true, text: staged.text };
}

function appendEvents(logPath, lines) {
  return commitLog(logPath, stageLog(logPath, lines));
}

function changeEventLine(input) {
  if (!input || typeof input !== "object") throw new Error("source is not an object");
  if (input.type !== "snapshot" && input.type !== "change" && input.type !== "reversal") {
    throw new Error("source type must be snapshot, change, or reversal");
  }
  if (typeof input.snapshot_at !== "string" || !input.snapshot_at) throw new Error("snapshot_at required");
  if (typeof input.subject !== "string" || !input.subject) throw new Error("subject required");
  if (typeof input.source !== "string" || !input.source) throw new Error("source required");
  const event = {
    type: input.type,
    subject: input.subject,
    source: input.source,
    snapshot_at: input.snapshot_at
  };
  event.event_id = model.contentEventId(event);
  if (input.record && (input.type === "change" || input.type === "reversal")) {
    const record = model.recordFromRow(input.record);
    model.inheritObservationTime(record, input.snapshot_at);
    event.record = record;
  }
  if (Array.isArray(input.nodes)) event.count = input.nodes.length;
  return JSON.stringify(event);
}

function sourceSnapshotDocs(root) {
  const dir = path.join(root, "sources");
  if (!fs.existsSync(dir)) return [];
  const docs = [];
  for (const name of fs.readdirSync(dir).sort()) {
    const folder = path.join(dir, name);
    if (!fs.statSync(folder).isDirectory()) continue;
    verifyChecksums(folder);
    const doc = readJson(path.join(folder, "snapshot.json"));
    if (!doc || !Array.isArray(doc.nodes)) throw new Error("source snapshot has no nodes");
    docs.push(doc);
  }
  return docs;
}

function evidenceDocs(root) {
  return snapshotFiles(root).concat(sourceSnapshotDocs(root));
}

function logRecords(logText) {
  const records = [];
  if (!logText) return records;
  for (const line of logText.split("\n")) {
    if (!line) continue;
    const event = JSON.parse(line);
    if ((event.type !== "change" && event.type !== "reversal") || !event.record) continue;
    records.push(event.record);
  }
  return records;
}

function writeSourceSnapshot(root, eventId, nodes) {
  const dir = path.join(root, "sources", eventId);
  const file = path.join(dir, "snapshot.json");
  const body = JSON.stringify({ nodes: nodes }) + "\n";
  if (fs.existsSync(file)) {
    verifyChecksums(dir);
    return;
  }
  const stage = path.join(root, ".source-stage-" + eventId);
  fs.rmSync(stage, { recursive: true, force: true });
  fs.mkdirSync(stage, { recursive: true });
  try {
    fs.writeFileSync(path.join(stage, "snapshot.json"), body);
    const hash = crypto.createHash("sha256").update(body).digest("hex");
    fs.writeFileSync(path.join(stage, "SHA256SUMS"), hash + "  snapshot.json\n");
    fs.mkdirSync(path.join(root, "sources"), { recursive: true });
    fs.renameSync(stage, dir);
  } catch (error) {
    fs.rmSync(stage, { recursive: true, force: true });
    throw error;
  }
}

function importAll(root, sourceFile) {
  const logPath = path.join(root, "events", "log.jsonl");
  let eventLine = null;
  let pendingSnapshot = null;
  if (sourceFile) {
    const source = readJson(sourceFile);
    eventLine = changeEventLine(source);
    if (source.type === "snapshot") {
      if (!Array.isArray(source.nodes)) throw new Error("snapshot source has no nodes");
      const event = JSON.parse(eventLine);
      const stored = path.join(root, "sources", event.event_id, "snapshot.json");
      if (!fs.existsSync(stored)) pendingSnapshot = { eventId: event.event_id, nodes: source.nodes };
    }
  }
  const docs = evidenceDocs(root);
  const candidateDocs = pendingSnapshot ? docs.concat([{ nodes: pendingSnapshot.nodes }]) : docs;
  const lines = seedEvents(root);
  if (eventLine) lines.push(eventLine);
  const staged = stageLog(logPath, lines);
  const records = model.projectObservations(candidateDocs, logRecords(staged.text));
  if (pendingSnapshot) writeSourceSnapshot(root, pendingSnapshot.eventId, pendingSnapshot.nodes);
  const appended = commitLog(logPath, staged);
  const events = appended.text.split("\n").filter(Boolean).map((line) => JSON.parse(line));
  const pack = model.exportPack(records, events);
  fs.writeFileSync(path.join(root, "registry.json"), JSON.stringify({ schema: 1, records: records }, null, 2) + "\n");
  return pack;
}

function writeExport(pack, file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(pack, null, 2) + "\n");
}

function parseArgs(argv) {
  const args = { root: DEFAULT_ROOT, source: null, exportFile: null };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--root") args.root = path.resolve(argv[++i]);
    else if (argv[i] === "--source") args.source = path.resolve(argv[++i]);
    else if (argv[i] === "--export") args.exportFile = path.resolve(argv[++i]);
    else throw new Error("unknown argument");
  }
  return args;
}

function main(argv) {
  const args = parseArgs(argv);
  const pack = importAll(args.root, args.source);
  const exportFile = args.exportFile || path.resolve(args.root, "../../hosted/server/private/data/devops.json");
  if (args.root === DEFAULT_ROOT || args.exportFile) writeExport(pack, exportFile);
  return pack;
}

module.exports = {
  importAll: importAll,
  appendEvents: appendEvents,
  changeEventLine: changeEventLine,
  writeExport: writeExport,
  main: main
};

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error("registry import refused: " + error.message);
    process.exit(1);
  }
}
