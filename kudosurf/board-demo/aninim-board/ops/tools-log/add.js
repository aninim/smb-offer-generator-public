#!/usr/bin/env node
/* Tools log helper. Validates, upserts one tool by id, writes the canonical
   tools.json, and copies it byte-for-byte to the gated hosted data folder.
   Never deletes rows: set status to "disabled" instead. */

"use strict";

const fs = require("node:fs");
const path = require("node:path");

const CANONICAL = path.join(__dirname, "tools.json");
const HOSTED = path.join(__dirname, "..", "..", "hosted", "server", "private", "data", "tools.json");

const KEYS = ["id", "name", "what", "where", "trigger", "owner", "status", "last_verified", "path", "unverified"];
const WHERE = ["Asi", "Mac", "box", "HA", "cloud"];
const STATUS = ["working", "partial", "blocked", "disabled"];
const REQUIRED_NEW = ["id", "name", "what", "where", "trigger", "owner", "status", "path"];
const SECRET_KEY = /token|secret|passw|passcode|cookie|api[_-]?key|credential|private[_-]?key|bearer|session|auth/i;
const SECRET_VALUE = [
  /\b(?:sk|pk|ghp|gho|ghs|xox[abp])[-_][A-Za-z0-9_-]{10,}/,
  /\bAIza[0-9A-Za-z_-]{20,}/,
  /\bBearer\s+\S{8,}/i,
  /\b(?:password|passwd|token|secret|cookie|api[_-]?key)\s*[=:]\s*\S/i,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}/
];

function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + "T00:00:00Z");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

function validateTool(tool) {
  const errors = [];
  if (!tool || typeof tool !== "object" || Array.isArray(tool)) return ["tool must be an object"];
  Object.keys(tool).forEach(function (key) {
    if (SECRET_KEY.test(key)) errors.push("refused secret-looking key: " + key);
    else if (KEYS.indexOf(key) < 0) errors.push("unknown key: " + key);
  });
  ["id", "name", "what", "trigger", "owner", "path"].forEach(function (key) {
    if (typeof tool[key] !== "string" || !tool[key].trim()) errors.push(key + " must be a non-empty string");
  });
  if (typeof tool.id === "string" && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tool.id)) errors.push("id must be kebab-case");
  if (!Array.isArray(tool.where) || !tool.where.length) errors.push("where must be a non-empty array");
  else {
    tool.where.forEach(function (place) {
      if (WHERE.indexOf(place) < 0) errors.push("where has unknown place: " + place);
    });
    if (new Set(tool.where).size !== tool.where.length) errors.push("where has duplicates");
  }
  if (STATUS.indexOf(tool.status) < 0) errors.push("status must be one of " + STATUS.join(", "));
  if (typeof tool.unverified !== "boolean") errors.push("unverified must be a boolean");
  if (tool.last_verified !== "" && !isDate(tool.last_verified)) errors.push("last_verified must be YYYY-MM-DD or empty");
  if (tool.unverified === false && tool.last_verified === "") errors.push("a verified tool needs last_verified");
  if (tool.unverified === true && tool.status === "working") errors.push("an unverified tool cannot be status working");
  Object.keys(tool).forEach(function (key) {
    const values = Array.isArray(tool[key]) ? tool[key] : [tool[key]];
    values.forEach(function (value) {
      if (typeof value !== "string") return;
      if (SECRET_VALUE.some(function (re) { return re.test(value); })) errors.push(key + " looks like it contains a secret or an email");
    });
  });
  return errors;
}

function validateLog(log) {
  const errors = [];
  if (!log || typeof log !== "object") return ["log must be an object"];
  if (log.version !== 1) errors.push("version must be 1");
  if (!isDate(log.updated_at)) errors.push("updated_at must be YYYY-MM-DD");
  if (!Array.isArray(log.tools)) return errors.concat("tools must be an array");
  const seen = {};
  log.tools.forEach(function (tool, i) {
    validateTool(tool).forEach(function (msg) { errors.push("tools[" + i + "] " + msg); });
    if (tool && seen[tool.id]) errors.push("duplicate id: " + tool.id);
    if (tool) seen[tool.id] = true;
  });
  return errors;
}

function ordered(tool) {
  const out = {};
  KEYS.forEach(function (key) { out[key] = tool[key]; });
  return out;
}

function serialize(log) {
  return JSON.stringify({
    version: log.version,
    updated_at: log.updated_at,
    tools: log.tools.map(ordered)
  }, null, 2) + "\n";
}

/* Returns { log, action } with action "added", "updated", or "unchanged". */
function upsert(log, input, today) {
  const index = log.tools.findIndex(function (tool) { return tool.id === input.id; });
  let next;
  if (index < 0) {
    const missing = REQUIRED_NEW.filter(function (key) { return input[key] == null; });
    if (missing.length) throw new Error("new tool is missing: " + missing.join(", "));
    next = Object.assign({ last_verified: "", unverified: false }, input);
  } else {
    next = Object.assign({}, log.tools[index], input);
  }
  const errors = validateTool(next);
  if (errors.length) throw new Error(errors.join("; "));
  next = ordered(next);
  if (index >= 0 && JSON.stringify(log.tools[index]) === JSON.stringify(next)) return { log: log, action: "unchanged" };
  const tools = log.tools.slice();
  if (index < 0) tools.push(next);
  else tools[index] = next;
  return {
    log: { version: log.version, updated_at: today, tools: tools },
    action: index < 0 ? "added" : "updated"
  };
}

function writeBoth(log, canonical, hosted) {
  const errors = validateLog(log);
  if (errors.length) throw new Error(errors.join("; "));
  const text = serialize(log);
  fs.writeFileSync(canonical, text);
  fs.mkdirSync(path.dirname(hosted), { recursive: true });
  fs.writeFileSync(hosted, text);
}

function load(canonical) {
  return JSON.parse(fs.readFileSync(canonical, "utf8"));
}

function add(input, options) {
  const opts = options || {};
  const canonical = opts.canonical || CANONICAL;
  const hosted = opts.hosted || HOSTED;
  const today = opts.today || new Date().toISOString().slice(0, 10);
  const result = upsert(load(canonical), input, today);
  writeBoth(result.log, canonical, hosted);
  return result.action;
}

function sync(options) {
  const opts = options || {};
  const canonical = opts.canonical || CANONICAL;
  writeBoth(load(canonical), canonical, opts.hosted || HOSTED);
}

function parseArgs(argv) {
  const input = {};
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--sync" || arg === "--stdin") { flags[arg.slice(2)] = true; continue; }
    if (!arg.startsWith("--")) throw new Error("unexpected argument: " + arg);
    const key = arg.slice(2).replace(/-/g, "_");
    const value = argv[++i];
    if (value == null) throw new Error(arg + " needs a value");
    if (key === "where") input.where = value.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
    else if (key === "unverified") input.unverified = value === "true";
    else input[key] = value;
  }
  return { input: input, flags: flags };
}

function main() {
  const parsed = parseArgs(process.argv.slice(2));
  if (parsed.flags.sync) {
    sync();
    console.log("synced " + path.relative(process.cwd(), HOSTED));
    return;
  }
  let input = parsed.input;
  if (parsed.flags.stdin || !Object.keys(input).length) input = JSON.parse(fs.readFileSync(0, "utf8"));
  console.log(add(input) + " " + input.id);
}

if (require.main === module) {
  try { main(); } catch (err) { console.error("tools-log: " + err.message); process.exit(1); }
}

module.exports = { KEYS, WHERE, STATUS, validateTool, validateLog, serialize, upsert, add, sync, parseArgs, CANONICAL, HOSTED };
