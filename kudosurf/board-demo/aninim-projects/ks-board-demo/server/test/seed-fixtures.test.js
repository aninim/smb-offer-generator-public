"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { describe, it } = require("node:test");

describe("seed-fixtures error logging", () => {
  it("catch logs err.message / err.code only (no full error object dump)", () => {
    const src = fs.readFileSync(
      path.join(__dirname, "../scripts/seed-fixtures.js"),
      "utf8"
    );
    assert.match(src, /err\.message/);
    assert.match(src, /err\.code/);
    // Must not console.error(err) the whole object (credentials risk).
    assert.doesNotMatch(src, /console\.error\(\s*err\s*\)/);
  });
});
