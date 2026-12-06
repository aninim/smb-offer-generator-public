"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { describe, it } = require("node:test");

describe("normalizeReplyText", () => {
  it("allows already-trimmed text including internal newlines; rejects empty/pad/overlong", async () => {
    const mod = await import(
      pathToFileURL(path.join(__dirname, "../public/js/reply-text.js")).href
    );
    const { normalizeReplyText } = mod;
    assert.deepEqual(normalizeReplyText("hello there"), {
      ok: true,
      text: "hello there",
    });
    assert.equal(normalizeReplyText("Hi,\n\n— Kudo Surf team").ok, true);
    assert.equal(normalizeReplyText("   ").ok, false);
    assert.equal(normalizeReplyText("\n\t").ok, false);
    assert.equal(normalizeReplyText("\u00A0").ok, false);
    assert.equal(normalizeReplyText("\u00A0hello\u00A0").ok, false);
    assert.equal(normalizeReplyText("  hello there  ").ok, false);
    assert.equal(normalizeReplyText("hello ").ok, false);
    assert.equal(normalizeReplyText(" hello").ok, false);
    assert.equal(normalizeReplyText("x".repeat(1001)).ok, false);
    assert.equal(normalizeReplyText("x".repeat(1000)).ok, true);
  });

  it("rejects U+0085 (NEL) as leading/trailing pad; allows internal NEL", async () => {
    const mod = await import(
      pathToFileURL(path.join(__dirname, "../public/js/reply-text.js")).href
    );
    const { normalizeReplyText } = mod;
    assert.equal(normalizeReplyText("\u0085").ok, false);
    assert.equal(normalizeReplyText("\u0085hello").ok, false);
    assert.equal(normalizeReplyText("hello\u0085").ok, false);
    assert.equal(normalizeReplyText(" \u0085hello").ok, false);
    assert.equal(normalizeReplyText("hello\u0085 ").ok, false);
    assert.equal(normalizeReplyText("\u0085\u0085").ok, false);
    const withInternal = normalizeReplyText("hello\u0085there");
    assert.equal(withInternal.ok, true);
    assert.equal(withInternal.text, "hello\u0085there");
  });

  it("allows every reply-templates.js output verbatim", async () => {
    const textMod = await import(
      pathToFileURL(path.join(__dirname, "../public/js/reply-text.js")).href
    );
    const tplMod = await import(
      pathToFileURL(path.join(__dirname, "../public/js/reply-templates.js")).href
    );
    const { normalizeReplyText } = textMod;
    const { pickSuggestedReply } = tplMod;
    const samples = [
      pickSuggestedReply({
        contactName: "Maya",
        latestCustomerText: "My son is 9 — soft-top board rental for kids?",
      }),
      pickSuggestedReply({
        contactName: "Sam Rivera",
        latestCustomerText: "Can we book a beginner lesson this weekend?",
      }),
      pickSuggestedReply({
        contactName: "Alex",
        latestCustomerText: "Do you rent softboard gear for a 6' rider?",
      }),
      pickSuggestedReply({
        contactName: "Jordan",
        latestCustomerText: "Is the sunset session still on with this weather?",
      }),
      pickSuggestedReply({
        contactName: "Email Guest",
        latestCustomerText: "Hello from Tel Aviv",
      }),
    ];
    for (const text of samples) {
      assert.match(text, /\n\n— Kudo Surf team$/);
      const out = normalizeReplyText(text);
      assert.equal(out.ok, true, "template must pass client validation: " + text.slice(0, 40));
      assert.equal(out.text, text);
    }
  });
});
