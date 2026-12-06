"use strict";

const assert = require("node:assert/strict");
const { describe, it } = require("node:test");
const {
  inferAssignee,
  inferAssigneeEntry,
  inferTopic,
  isDoneStatus,
  boardColumn,
  isBusinessCorrespondence,
  normalizeAssignees,
  cardHasOwnerRole,
  computeOwnerOverviewMetrics,
  ASSIGNEE_DIRECTORY,
  countNewsletterOptIns,
} = require("../lib/card-classify");

describe("card-classify", () => {
  it("defaults assignee to Desk", () => {
    assert.equal(
      inferAssignee({
        last_message: { text: "Hello from Tel Aviv", direction: "incoming" },
      }),
      "Desk"
    );
  });

  it("assigns Owner for pricing / consignment", () => {
    assert.equal(
      inferAssignee({
        last_message: { text: "What is the price to consign my shortboard?", direction: "incoming" },
      }),
      "Owner"
    );
  });

  it("assigns Owner when customer asks for the owner", () => {
    assert.equal(
      inferAssignee({
        last_message: { text: "Can I speak to the owner please?", direction: "incoming" },
      }),
      "Owner"
    );
  });

  it("assigns Owner for hot surfboard lead", () => {
    assert.equal(
      inferAssignee({
        scorecard: { surfboard: true },
        last_message: { text: "Interested in buying a surfboard today", direction: "incoming" },
      }),
      "Owner"
    );
  });

  it("assigns Owner for business email (supplier / invoice)", () => {
    const card = {
      channel: "email",
      title: "Supplier invoice",
      last_message: {
        text: "Tax invoice INV-1 for wholesale shipment — Net 30",
        direction: "incoming",
      },
    };
    assert.equal(isBusinessCorrespondence(card), true);
    assert.equal(inferAssignee(card), "Owner");
    assert.equal(inferAssigneeEntry(card).id, "owner-james");
    assert.equal(inferAssigneeEntry(card).role, "owner");
  });

  it("uses assignees list / directory ids (not a boolean)", () => {
    assert.ok(ASSIGNEE_DIRECTORY.some((a) => a.role === "desk"));
    assert.ok(ASSIGNEE_DIRECTORY.some((a) => a.role === "owner" && a.id === "owner-james"));
    const list = normalizeAssignees({ owner: "Owner" });
    assert.deepEqual(list, [{ id: "owner-james", role: "owner" }]);
    assert.equal(cardHasOwnerRole({ assignees: list }), true);
    assert.equal(cardHasOwnerRole({ assignees: [{ id: "desk", role: "desk" }] }), false);
  });

  it("infers Rental topic from rental label / text", () => {
    assert.equal(
      inferTopic({
        labels: ["rental"],
        scorecard: { rental: true },
        last_message: { text: "half-day rental", direction: "incoming" },
      }),
      "Rental"
    );
  });

  it("maps lesson-ish text to Other (not a Lesson offering)", () => {
    assert.equal(
      inferTopic({
        last_message: { text: "Looking for a beginner lesson", direction: "incoming" },
      }),
      "Other"
    );
  });

  it("isDoneStatus treats done / closed statuses", () => {
    assert.equal(isDoneStatus({ status: "done" }), true);
    assert.equal(isDoneStatus({ status: "new" }), false);
    assert.equal(isDoneStatus({ status: "owned", ticket_status: "Closed won" }), true);
  });

  it("boardColumn maps statuses to Open / Waiting / Reminder / Done", () => {
    assert.equal(boardColumn({ status: "new" }), "open");
    assert.equal(boardColumn({ status: "owned" }), "open");
    assert.equal(boardColumn({}), "open");
    assert.equal(boardColumn({ status: "waiting" }), "waiting");
    assert.equal(boardColumn({ status: "follow_up" }), "reminder");
    assert.equal(boardColumn({ status: "done" }), "done");
    assert.equal(boardColumn({ status: "waiting", ticket_status: "Closed lost" }), "done");
  });

  it("counts newsletter opt-ins from scorecard", () => {
    assert.equal(
      countNewsletterOptIns([
        { scorecard: { newsletter_opt_in: true } },
        { scorecard: { newsletter_opt_in: false } },
        {},
      ]),
      1
    );
  });

  it("computes Owner overview metrics from demo fields", () => {
    const m = computeOwnerOverviewMetrics([
      {
        channel: "email",
        status: "new",
        assignees: [{ id: "owner-james", role: "owner" }],
        scorecard: {},
      },
      {
        channel: "whatsapp",
        status: "new",
        topic: "Surfboard",
        scorecard: {
          surfboard: true,
          lead_stage: "hot",
          handed_to_staff: true,
          first_reply_minutes: 3,
        },
        labels: ["lead-hot"],
      },
      {
        channel: "instagram",
        status: "new",
        topic: "Surfboard",
        scorecard: {
          surfboard: true,
          lead_stage: "warm",
          rack_qr_scan: true,
          first_reply_minutes: 5,
        },
        labels: ["rack:KS-RACK-14", "warm-lead"],
      },
      {
        channel: "messenger",
        status: "done",
        scorecard: {
          newsletter_opt_in: true,
          warm_followup_done: true,
          auto_answered: true,
          first_reply_minutes: 1,
        },
      },
    ]);
    assert.equal(m.byChannel.email, 1);
    assert.equal(m.byChannel.whatsapp, 1);
    assert.equal(m.handedToStaff, 1);
    assert.equal(m.autoAnswered, 1);
    assert.deepEqual(m.leadStages, { hot: 1, warm: 1, cold: 0 });
    assert.equal(m.rackQrScans, 1);
    assert.equal(m.medianFirstReplyMinutes, 3);
    assert.equal(m.warmFollowupsDone, 1);
    assert.equal(m.newsletterOptIns, 1);
    // Email + inferred Owner on open surfboard cards
    assert.equal(m.ownerItemsWaiting, 3);
  });
});
