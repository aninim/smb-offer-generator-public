"use strict";

const assert = require("node:assert/strict");
const { describe, it } = require("node:test");
const {
  pickSuggestedReply,
  suggestedReplyForCard,
  latestCustomerText,
} = require("../lib/reply-templates");

describe("reply templates", () => {
  it("does not pitch lessons as a sold offering", () => {
    const text = pickSuggestedReply({
      contactName: "Sam Rivera",
      latestCustomerText: "Can we book a beginner lesson this weekend?",
    });
    assert.match(text, /^Hi Sam,/);
    assert.doesNotMatch(text, /happy to help with lessons/i);
    assert.doesNotMatch(text, /\$\d/);
    assert.doesNotMatch(text, /\b\d{1,2}:\d{2}\b/);
  });

  it("picks gear/boards clarifying reply", () => {
    const text = pickSuggestedReply({
      contactName: "Alex",
      latestCustomerText: "Do you rent softboard gear for a 6' rider?",
    });
    assert.match(text, /size|style|stock|desk|day/i);
    assert.doesNotMatch(text, /\$\d/);
  });

  it("picks soft-top / kids gear clarifying reply", () => {
    const text = pickSuggestedReply({
      contactName: "Maya",
      latestCustomerText: "My son is 9 — soft-top board rental for kids?",
    });
    assert.match(text, /size|style|stock|desk|day/i);
    assert.doesNotMatch(text, /\$\d/);
  });

  it("picks generic clarifying reply for weather/session", () => {
    const text = pickSuggestedReply({
      contactName: "Jordan",
      latestCustomerText: "Is the sunset session still on with this weather?",
    });
    assert.match(text, /what you need|hoping for/i);
    assert.doesNotMatch(text, /\b4\s*pm\b/i);
    assert.doesNotMatch(text, /\$\d/);
  });

  it("falls back to generic clarifying reply", () => {
    const text = pickSuggestedReply({
      contactName: "Email Guest",
      latestCustomerText: "Hello from Tel Aviv",
    });
    assert.match(text, /^Hi,/);
    assert.match(text, /what you need/i);
    assert.doesNotMatch(text, /lessons, board rental, or both/i);
    assert.doesNotMatch(text, /\$\d/);
  });

  it("suggestedReplyForCard uses latest incoming thread message", () => {
    const card = {
      contact: { name: "Oren Elimelech" },
      thread: [
        { direction: "incoming", text: "Hi, do you have a beginner surf lesson tomorrow morning for two?" },
        { direction: "outgoing", text: "old ks note" },
      ],
    };
    assert.match(latestCustomerText(card), /beginner surf lesson/);
    const text = suggestedReplyForCard(card);
    assert.match(text, /^Hi Oren,/);
    assert.doesNotMatch(text, /happy to help with lessons/i);
  });
});
