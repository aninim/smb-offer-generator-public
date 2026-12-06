"use strict";

const assert = require("node:assert/strict");
const { describe, it } = require("node:test");
const { demoStoryCards } = require("../lib/demo-story-cards");
const { normalizeTicket } = require("../lib/ticket-schema");
const {
  cardHasOwnerRole,
  countNewsletterOptIns,
  computeOwnerOverviewMetrics,
  boardColumn,
} = require("../lib/card-classify");

describe("demo-story-cards", () => {
  const cards = demoStoryCards();

  it("covers every channel", () => {
    const channels = new Set(cards.map((c) => c.channel));
    for (const ch of ["website", "whatsapp", "instagram", "messenger", "email"]) {
      assert.ok(channels.has(ch), "missing channel " + ch);
    }
  });

  it("includes the six required story tags", () => {
    const tags = new Set(cards.map((c) => c.demo_tag));
    for (const t of [
      "story:site-chat",
      "story:bot-escalate",
      "story:surfboard-hot",
      "story:rack-qr",
      "story:lost-newsletter",
      "story:business-email",
    ]) {
      assert.ok(tags.has(t), "missing " + t);
    }
  });

  it("surfboard hot lead is Owner with warm-up + hold hand-off", () => {
    const hot = cards.find((c) => c.id === "demo-surfboard-hot");
    assert.ok(hot);
    assert.equal(hot.owner, "Owner");
    assert.deepEqual(hot.assignees, [{ id: "owner-james", role: "owner" }]);
    assert.equal(hot.scorecard.surfboard, true);
    const blob = hot.thread.map((m) => m.text).join("\n");
    assert.match(blob, /level|budget|dates|island/i);
    assert.match(blob, /Hot|hold|visit|James/i);
  });

  it("business email is Owner; rack QR has rack id; newsletter opt-in counts", () => {
    const biz = cards.find((c) => c.id === "demo-email-supplier");
    assert.ok(cardHasOwnerRole(biz));
    const rack = cards.find((c) => c.id === "demo-ig-rack-qr");
    assert.ok(rack.labels.some((l) => /KS-RACK-14/.test(l)));
    assert.equal(countNewsletterOptIns(cards), 1);
  });

  it("Owner overview metrics are honest to sample stories", () => {
    const m = computeOwnerOverviewMetrics(cards);
    assert.ok(m.totalConversations >= 6);
    assert.equal(m.leadStages.hot, 1);
    assert.equal(m.leadStages.warm, 1);
    assert.equal(m.leadStages.cold, 1);
    assert.equal(m.rackQrScans, 1);
    assert.equal(m.newsletterOptIns, 1);
    assert.equal(m.warmFollowupsDone, 1);
    assert.ok(m.medianFirstReplyMinutes != null);
    assert.ok(m.ownerItemsWaiting >= 2);
    assert.ok(m.handedToStaff >= 1);
    assert.ok(m.autoAnswered >= 1);
  });

  it("spreads the stories across Open / Waiting / Reminder / Done", () => {
    const col = (id) => boardColumn(cards.find((c) => c.id === id));
    assert.equal(col("demo-site-hours"), "open");
    assert.equal(col("demo-surfboard-hot"), "open");
    assert.equal(col("demo-email-supplier"), "open");
    assert.equal(col("demo-wa-bot-escalate"), "waiting");
    assert.equal(col("demo-ig-rack-qr"), "reminder");
    assert.equal(col("demo-msgr-lost-newsletter"), "done");
    for (const id of ["open", "waiting", "reminder", "done"]) {
      assert.ok(cards.some((c) => boardColumn(c) === id), "empty column " + id);
    }
  });

  it("normalizes every story card", () => {
    for (const raw of cards) {
      const card = normalizeTicket(raw);
      assert.ok(Array.isArray(card.assignees) && card.assignees.length);
      assert.ok(card.owner === "Desk" || card.owner === "Owner");
      assert.ok(card.topic);
    }
  });
});
