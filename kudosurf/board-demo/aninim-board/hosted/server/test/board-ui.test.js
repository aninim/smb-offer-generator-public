/* Board tab UI helpers that run without a DOM: the totals strip (Oren, Ask box 26 Oct). */
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { describe, it } = require("node:test");

const SRC = path.join(__dirname, "..", "private", "board", "board.js");
const { totals, proofChip } = require(SRC);

describe("totals strip", () => {
  it("counts open cards: Daily, Needs you, Waiting, Others = On it + Review + Later", () => {
    const cards = [
      { column: "daily" }, { column: "daily" }, { column: "needs_you" }, { column: "waiting" }, { column: "waiting" },
      { column: "on_it" }, { column: "review" }, { column: "later" }, { column: "later" },
      { column: "done" }, { column: "done", cancelled_at: "2026-10-26T07:00:00+02:00" },
    ];
    const t = totals(cards);
    assert.deepEqual([t.daily, t.needs_you, t.waiting, t.others], [2, 1, 2, 4]);
    assert.deepEqual(t.by, { on_it: 1, review: 1, later: 2 });
  });

  it("handles an empty / missing board", () => {
    assert.deepEqual([totals([]).others, totals(undefined).daily], [0, 0]);
  });

  it("links proof only for https and keeps box paths as text", () => {
    const https = proofChip({ value: "https://example.com/run", kind: "url" });
    assert.match(https, /<a\b[^>]*href="https:\/\/example\.com\/run"/);
    for (const value of ["./docs/shay-rikuz-2026-08-31.pdf", "/workspace/qc/x.md", "/home/box/x.png"]) {
      const html = proofChip({ value, kind: "screenshot" });
      assert.equal(html.includes("<a"), false, value);
      assert.equal(html.includes("href="), false, value);
      assert.match(html, new RegExp('^<span class="bd-chip pf" title="' + value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '">'));
    }
  });

  it("strip sits at the very top of the Board tab and is re-rendered on every render", () => {
    const js = fs.readFileSync(SRC, "utf8");
    assert.match(js, /root\.innerHTML =\s*'<div class="bd-tot" id="bd-tot"/);
    assert.match(js, /function render\(\) \{\s*renderTotals\(\);/);
    assert.match(js, /data-act="totgo"/);
  });
});
