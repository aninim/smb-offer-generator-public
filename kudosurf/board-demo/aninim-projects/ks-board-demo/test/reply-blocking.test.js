"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { describe, it } = require("node:test");

describe("hasBlockingReply", () => {
  it("blocks queued, sending, and unknown; allows sent/failed/empty", async () => {
    const mod = await import(
      pathToFileURL(path.join(__dirname, "../public/js/reply-blocking.js")).href
    );
    const { hasBlockingReply } = mod;
    assert.equal(hasBlockingReply(null), false);
    assert.equal(hasBlockingReply({}), false);
    assert.equal(hasBlockingReply({ status: "sent" }), false);
    assert.equal(hasBlockingReply({ status: "failed" }), false);
    assert.equal(hasBlockingReply({ status: "failed_rejected" }), false);
    assert.equal(hasBlockingReply({ status: "queued" }), true);
    assert.equal(hasBlockingReply({ status: "sending" }), true);
    assert.equal(hasBlockingReply({ status: "unknown" }), true);
  });

  it("anyBlocking flag blocks even when display status is failed", async () => {
    const mod = await import(
      pathToFileURL(path.join(__dirname, "../public/js/reply-blocking.js")).href
    );
    const { hasBlockingReply, foldRepliesByTicket, canQueueLiveReply } = mod;
    // Newer failed, older unknown → still block.
    const folded = foldRepliesByTicket([
      { ticketId: "t1", status: "failed", error: "nope", id: "r-new" },
      { ticketId: "t1", status: "unknown", error: "maybe", id: "r-old" },
    ]);
    assert.equal(folded.t1.status, "failed");
    assert.equal(folded.t1.anyBlocking, true);
    assert.equal(hasBlockingReply(folded.t1), true);
    assert.equal(
      canQueueLiveReply({ id: "t1", origin: "live" }, folded.t1),
      false
    );
  });

  it("canQueueLiveReply requires live origin and no blocker", async () => {
    const mod = await import(
      pathToFileURL(path.join(__dirname, "../public/js/reply-blocking.js")).href
    );
    const { canQueueLiveReply } = mod;
    assert.equal(canQueueLiveReply(null, null), false);
    assert.equal(canQueueLiveReply({ origin: "seed" }, null), false);
    assert.equal(canQueueLiveReply({ origin: "live" }, null), true);
    assert.equal(
      canQueueLiveReply({ origin: "live" }, { status: "queued" }),
      false
    );
    assert.equal(
      canQueueLiveReply({ origin: "live" }, { status: "sent" }),
      true
    );
  });
});

describe("replyStatusLabel", () => {
  it("shows Chatwoot delivery failures and delivered/read clearly", async () => {
    const mod = await import(
      pathToFileURL(path.join(__dirname, "../public/js/board.js")).href
    );
    const { replyStatusLabel } = mod;
    assert.equal(replyStatusLabel({ status: "sent" }), "Sent to Chatwoot.");
    assert.equal(replyStatusLabel({ status: "sent", deliveryStatus: "sent" }), "Sent to Chatwoot.");
    assert.equal(replyStatusLabel({ status: "sent", deliveryStatus: "delivered" }), "Delivered.");
    assert.equal(replyStatusLabel({ status: "sent", deliveryStatus: "read" }), "Read.");
    assert.equal(
      replyStatusLabel({
        status: "sent",
        deliveryStatus: "failed",
        deliveryError: "Authentication Error",
      }),
      "Delivery failed: Authentication Error"
    );
    assert.equal(replyStatusLabel({ status: "expired" }), "Reply expired, not sent.");
    assert.equal(
      replyStatusLabel({ status: "sent", deliveryStatus: "unknown-stale" }),
      "Delivery status unknown."
    );
  });
});

describe("applySendDisabledFromStatuses", () => {
  it("disables Send immediately when snapshot is queued/sending/unknown", async () => {
    const mod = await import(
      pathToFileURL(path.join(__dirname, "../public/js/board.js")).href
    );
    const { applySendDisabledFromStatuses } = mod;
    const btn = { disabled: false };
    const live = { id: "t1", origin: "live" };
    assert.equal(
      applySendDisabledFromStatuses(btn, live, { t1: { status: "queued" } }),
      true
    );
    assert.equal(btn.disabled, true);
    btn.disabled = false;
    assert.equal(
      applySendDisabledFromStatuses(btn, live, { t1: { status: "sending" } }),
      true
    );
    assert.equal(btn.disabled, true);
    btn.disabled = false;
    assert.equal(
      applySendDisabledFromStatuses(btn, live, { t1: { status: "unknown" } }),
      true
    );
    assert.equal(btn.disabled, true);
    btn.disabled = true;
    assert.equal(
      applySendDisabledFromStatuses(btn, live, { t1: { status: "sent" } }),
      false
    );
    assert.equal(btn.disabled, false);
  });
});

