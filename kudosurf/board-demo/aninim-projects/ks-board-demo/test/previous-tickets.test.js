"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { describe, it } = require("node:test");

describe("previousTicketsFor", () => {
  it("returns other tickets for the same contactKey, newest first", async () => {
    const mod = await import(
      pathToFileURL(path.join(__dirname, "../public/js/previous-tickets.js")).href
    );
    const { previousTicketsFor, previousTicketContext } = mod;
    const cards = [
      {
        id: "t-new",
        contactKey: "cwcontact:42",
        updated_at: "2026-11-16T10:00:00.000Z",
        channel: "whatsapp",
        last_message: { text: "reopened" },
      },
      {
        id: "t-old",
        contactKey: "cwcontact:42",
        updated_at: "2026-10-01T10:00:00.000Z",
        channel: "whatsapp",
        ticket_status: "Closed won",
        last_message: { text: "thanks, all set" },
      },
      {
        id: "t-mid",
        contactKey: "cwcontact:42",
        updated_at: "2026-11-01T10:00:00.000Z",
        channel: "email",
        last_message: { text: "mid" },
      },
      {
        id: "t-other",
        contactKey: "cwcontact:99",
        updated_at: "2026-11-15T10:00:00.000Z",
        last_message: { text: "other contact" },
      },
      {
        id: "t-nokey",
        updated_at: "2026-11-15T12:00:00.000Z",
        last_message: { text: "no key" },
      },
    ];

    const prev = previousTicketsFor(cards[0], cards);
    assert.deepEqual(
      prev.map((c) => c.id),
      ["t-mid", "t-old"]
    );

    assert.deepEqual(previousTicketsFor(cards[0], cards).length, 2);
    assert.deepEqual(previousTicketsFor({ id: "x", contactKey: null }, cards), []);
    assert.deepEqual(previousTicketsFor({ id: "x" }, cards), []);
    assert.deepEqual(
      previousTicketsFor({ id: "t-other", contactKey: "cwcontact:99" }, cards),
      []
    );

    const ctx = previousTicketContext(cards[0], cards);
    assert.equal(ctx.ticketId, "t-mid");
    assert.equal(ctx.text, "mid");
    assert.equal(ctx.channel, "email");
  });
});
