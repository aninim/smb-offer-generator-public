"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { describe, it } = require("node:test");

const {
  ingestPayload,
  mapChatwootPayload,
  mintContactKey,
} = require("../lib/chatwoot-ingest");
const { normalizeTicket } = require("../lib/ticket-schema");
const { createBoardStore } = require("../lib/board-store");
const {
  requireApiToken,
  resolveChannel,
  resolveChannelType,
  resolveConversationChannel,
  INBOX_CHANNEL_MAP,
  CHANNEL_TYPE_MAP,
} = require("../lib/chatwoot-config");

const FIXTURE_DIR = path.join(__dirname, "../fixtures/chatwoot");

function load(name) {
  return JSON.parse(fs.readFileSync(path.join(FIXTURE_DIR, name), "utf8"));
}

describe("ticket schema", () => {
  it("normalizes a minimal valid ticket", () => {
    const card = normalizeTicket({
      cw_conversation_id: "1",
      channel: "email",
      status: "new",
      title: "Hello",
      contact: { name: "Demo" },
    });
    assert.equal(card.channel, "email");
    assert.equal(card.status, "new");
    assert.equal(card.ticket_status, "New");
    assert.equal(card.owner, "Desk");
    assert.deepEqual(card.assignees, [{ id: "desk", role: "desk" }]);
    assert.equal(card.scorecard.surfboard, false);
    assert.equal(card.scorecard.newsletter_opt_in, false);
  });

  it("rejects unknown channel", () => {
    assert.throws(
      () => normalizeTicket({ cw_conversation_id: "1", channel: "bookings", status: "new" }),
      /invalid channel/
    );
  });
});

describe("chatwoot ingest mapper", () => {
  const channels = [
    ["email.json", "email", "-51001"],
    ["whatsapp.json", "whatsapp", "-51002"],
    ["messenger.json", "messenger", "-51003"],
    ["instagram.json", "instagram", "-51004"],
  ];

  for (const [file, channel, cwId] of channels) {
    it("maps " + file + " → " + channel, () => {
      const payload = load(file);
      const mapped = mapChatwootPayload(payload);
      assert.equal(mapped.channel, channel);
      assert.equal(mapped.cw_conversation_id, cwId);
      assert.equal(mapped.status, "new");
      assert.ok(mapped.last_message && mapped.last_message.text);
      assert.equal(mapped.last_message.direction, "incoming");
      assert.ok(mapped.owner === "Desk" || mapped.owner === "Owner");
      assert.ok(mapped.topic);
      const card = normalizeTicket({ ...mapped, id: "c1" });
      assert.equal(card.channel, channel);
    });
  }

  it("sets stable contactKey from Chatwoot contact id / email / phone", () => {
    assert.equal(mintContactKey({ id: 42, name: "A" }), "cwcontact:42");
    assert.equal(mintContactKey({ email: "Pat@Example.com", name: "P" }), "email:pat@example.com");
    assert.equal(mintContactKey({ phone: "+1 (555) 000-1111", name: "P" }), "phone:15550001111");
    assert.equal(mintContactKey({ identifier: "ig:foo", name: "P" }), "identifier:ig:foo");
    assert.equal(mintContactKey({ name: "Only Name" }), null);

    const withId = mapChatwootPayload({
      event: "conversation_updated",
      conversation: {
        id: 91001,
        inbox_id: 156949,
        status: "open",
        created_at: 1730002000,
        meta: { sender: { id: 77, name: "Dana", email: "dana@example.com" } },
        messages: [{ id: 1, content: "hi", message_type: 0, created_at: 1730002001 }],
      },
    });
    assert.equal(withId.contactKey, "cwcontact:77");
    assert.equal(withId.contact.email, "dana@example.com");
    const card = normalizeTicket({ ...withId, id: "cw-156949-91001" });
    assert.equal(card.contactKey, "cwcontact:77");

    const phoneOnly = mapChatwootPayload(load("whatsapp.json"));
    assert.equal(phoneOnly.contactKey, "phone:15550001111");

    const nameOnly = mapChatwootPayload({
      event: "conversation_updated",
      conversation: {
        id: 91002,
        inbox_id: 156878,
        status: "open",
        created_at: 1730002100,
        meta: { sender: { name: "Nameless Guest" } },
        messages: [{ id: 1, content: "hi", message_type: 0, created_at: 1730002101 }],
      },
    });
    assert.equal(nameOnly.contactKey, null);
  });

  it("resolves messenger inbox 156878 from config map", () => {
    assert.equal(resolveChannel("156878"), "messenger");
    assert.equal(INBOX_CHANNEL_MAP["156878"], "messenger");
  });

  it("maps Channel::* types when inbox id is unknown", () => {
    assert.equal(CHANNEL_TYPE_MAP["Channel::FacebookPage"], "messenger");
    assert.equal(resolveChannelType("Channel::Instagram"), "instagram");
    assert.equal(resolveChannelType("Channel::Whatsapp"), "whatsapp");
    assert.equal(resolveChannelType("Channel::Email"), "email");

    const mapped = mapChatwootPayload({
      event: "conversation_updated",
      inbox: { id: 777001, channel_type: "Channel::Whatsapp" },
      conversation: {
        id: 62001,
        inbox_id: 777001,
        status: "open",
        created_at: 1730000500,
        meta: { sender: { name: "WA Live" }, channel: "Channel::Whatsapp" },
        messages: [{ id: 1, content: "hi from wa", message_type: 0, created_at: 1730000501 }],
      },
    });
    assert.equal(mapped.channel, "whatsapp");
    assert.equal(mapped.origin, "live");

    assert.equal(
      resolveConversationChannel(
        { inbox_id: 999999, meta: { channel: "Channel::FacebookPage" } },
        null
      ),
      "messenger"
    );
    // Known inbox id wins over channel type
    assert.equal(
      resolveConversationChannel(
        { inbox_id: 156878, meta: { channel: "Channel::Email" } },
        null
      ),
      "messenger"
    );
  });

  it("upserts by cw_conversation_id (idempotent retry)", () => {
    const payload = load("messenger.json");
    let cards = [];
    const first = ingestPayload(cards, payload);
    assert.equal(first.created, true);
    assert.equal(first.card.id, "cw-156878--51003");
    cards = first.cards;
    const second = ingestPayload(cards, payload);
    assert.equal(second.created, false);
    assert.equal(second.cards.length, 1);
    assert.equal(second.card.id, "cw-156878--51003");
    // Unchanged payload must not bump v or force a new updated_at.
    assert.equal(second.unchanged, true);
    assert.equal(second.card.v, first.card.v);
    assert.equal(second.card.updated_at, first.card.updated_at);
  });

  it("keeps owned column on inbound bump", () => {
    const payload = load("email.json");
    let { cards } = ingestPayload([], payload);
    cards[0].status = "owned";
    cards[0].owner = "Alex (demo)";
    const again = ingestPayload(cards, payload);
    assert.equal(again.card.status, "owned");
    assert.equal(again.created, false);
  });

  it("dedupes messages by Chatwoot message id in one payload", () => {
    const payload = {
      event: "conversation_updated",
      conversation: {
        id: 88001,
        inbox_id: 156878,
        status: "open",
        created_at: 1730000700,
        meta: { sender: { name: "Dedupe" } },
        messages: [
          { id: 99001, content: "hello once", message_type: 0, created_at: 1730000701 },
          { id: 99001, content: "hello once", message_type: 0, created_at: 1730000701 },
          { id: 99002, content: "second", message_type: 0, created_at: 1730000702 },
        ],
      },
    };
    const mapped = mapChatwootPayload(payload);
    assert.equal(mapped.thread.length, 2);
    assert.deepEqual(
      mapped.thread.map((m) => m.id),
      ["99001", "99002"]
    );
  });

  it("never titles from Channel::* when subject is missing", () => {
    const mapped = mapChatwootPayload({
      event: "conversation_updated",
      conversation: {
        id: 88002,
        inbox_id: 156949,
        status: "open",
        created_at: 1730000800,
        meta: {
          sender: { name: "Mail Guest" },
          channel: "Channel::Email",
        },
        messages: [{ id: 1, content: "board rental question", message_type: 0, created_at: 1730000801 }],
      },
    });
    assert.doesNotMatch(mapped.title, /Channel::/i);
    assert.match(mapped.title, /Mail Guest/);
    assert.match(mapped.title, /board rental/);
  });

  it("ignores activity messages for title, snippet, and thread", () => {
    const mapped = mapChatwootPayload({
      event: "conversation_updated",
      conversation: {
        id: 2,
        inbox_id: 156949,
        status: "open",
        created_at: 1730001000,
        additional_attributes: { mail_subject: "Board inquiry test 101" },
        meta: {
          sender: { name: "Email Guest" },
          channel: "Channel::Email",
          assignee: { name: "Oren" },
        },
        messages: [
          {
            id: 1001,
            content: "I need a softboard for Saturday morning.",
            message_type: 0,
            created_at: 1730001001,
          },
          {
            id: 1002,
            content: "Assigned to Oren by Default Policy",
            message_type: 2,
            content_type: "text",
            created_at: 1730001002,
          },
        ],
      },
    });
    assert.equal(mapped.title, "Board inquiry test 101");
    assert.doesNotMatch(mapped.title, /Assigned to Oren/);
    assert.ok(mapped.last_message);
    assert.equal(mapped.last_message.text, "I need a softboard for Saturday morning.");
    assert.equal(mapped.last_message.direction, "incoming");
    assert.equal(mapped.thread.length, 1);
    assert.equal(mapped.thread[0].text, "I need a softboard for Saturday morning.");
    assert.ok(mapped.thread.every((m) => !/Assigned to Oren by Default Policy/.test(m.text)));
  });

  it("uses last_non_activity_message when list messages are only activity", () => {
    const customer =
      "Hi,\nWhat gear do u have for 6', 120kg dude? Looking for a softboard.";
    const mapped = mapChatwootPayload({
      event: "conversation_updated",
      conversation: {
        id: 2,
        inbox_id: 156949,
        status: "open",
        created_at: 1730001000,
        additional_attributes: { mail_subject: "Board inquiry test 101" },
        meta: {
          sender: { name: "Email Guest" },
          channel: "Channel::Email",
          assignee: { name: "Oren" },
        },
        // Live Chatwoot list shape: only the activity row is embedded.
        messages: [
          {
            id: 999013663,
            content: "Assigned to Oren by Default Policy",
            message_type: 2,
            content_type: "text",
            created_at: 1730001002,
          },
        ],
        last_non_activity_message: {
          id: 999013660,
          content: customer,
          message_type: 0,
          content_type: "incoming_email",
          created_at: 1730001001,
        },
      },
    });
    assert.equal(mapped.title, "Board inquiry test 101");
    assert.ok(mapped.last_message);
    assert.equal(mapped.last_message.text, customer);
    assert.doesNotMatch(mapped.last_message.text, /Assigned to Oren/);
    assert.equal(mapped.thread.length, 1);
    assert.equal(mapped.thread[0].text, customer);
  });

  it("clears stale activity snippet/thread on re-upsert", () => {
    const customer = "I need a softboard for Saturday morning.";
    const stale = {
      id: "cw-156949-2",
      cw_conversation_id: "2",
      cw_inbox_id: "156949",
      channel: "email",
      title: "Board inquiry test 101",
      status: "owned",
      origin: "live",
      owner: "Oren",
      last_message: {
        text: "Assigned to Oren by Default Policy",
        direction: "incoming",
        at: "2026-11-15T22:16:35.000Z",
      },
      thread: [
        {
          id: "999013663",
          text: "Assigned to Oren by Default Policy",
          direction: "incoming",
          at: "2026-11-15T22:16:35.000Z",
          private: false,
        },
      ],
      contact: { name: "Email Guest" },
      labels: [],
      scorecard: {},
    };
    const { card } = ingestPayload(
      [stale],
      {
        event: "conversation_updated",
        conversation: {
          id: 2,
          inbox_id: 156949,
          status: "open",
          created_at: 1730001000,
          additional_attributes: { mail_subject: "Board inquiry test 101" },
          meta: {
            sender: { name: "Email Guest" },
            channel: "Channel::Email",
            assignee: { name: "Oren" },
          },
          messages: [
            {
              id: 999013663,
              content: "Assigned to Oren by Default Policy",
              message_type: 2,
              content_type: "text",
              created_at: 1730001002,
            },
          ],
          last_non_activity_message: {
            id: 1001,
            content: customer,
            message_type: 0,
            content_type: "incoming_email",
            created_at: 1730001001,
          },
        },
      },
      { origin: "live" }
    );
    assert.equal(card.last_message.text, customer);
    assert.ok(card.thread.every((m) => !/Assigned to Oren/.test(m.text)));
    assert.equal(card.thread.length, 1);
  });

  it("seed origin keeps cN ids; live uses cw- inbox-conv ids", () => {
    const payload = load("whatsapp.json");
    const seed = ingestPayload([], payload, { origin: "seed", nextId: 1 });
    assert.equal(seed.card.id, "c1");
    assert.equal(seed.card.origin, "seed");
    assert.equal(seed.card.cw_conversation_id, "-51002");
    const live = ingestPayload([], payload, { origin: "live" });
    assert.equal(live.card.id, "cw-9002--51002");
    assert.equal(live.card.origin, "live");
  });

  it("live upsert with old fixture conv id 51001 does not touch seed c1", () => {
    const seedPayload = load("email.json");
    const seeded = ingestPayload([], seedPayload, { origin: "seed", nextId: 1 });
    assert.equal(seeded.card.id, "c1");
    assert.equal(seeded.card.origin, "seed");
    assert.equal(seeded.card.cw_conversation_id, "-51001");

    const livePayload = {
      event: "conversation_updated",
      conversation: {
        id: 51001,
        inbox_id: 156949,
        status: "open",
        created_at: 1730000900,
        meta: { sender: { name: "Live Guest" }, channel: "Channel::Email" },
        messages: [
          { id: 91001, content: "real live email", message_type: 0, created_at: 1730000901 },
        ],
      },
    };
    const live = ingestPayload(seeded.cards, livePayload, { origin: "live" });
    assert.equal(live.created, true);
    assert.equal(live.card.id, "cw-156949-51001");
    assert.equal(live.card.origin, "live");
    assert.equal(live.cards.length, 2);
    const seedDoc = live.cards.find((c) => c.id === "c1");
    assert.ok(seedDoc);
    assert.equal(seedDoc.origin, "seed");
    assert.equal(seedDoc.cw_conversation_id, "-51001");
    assert.equal(seedDoc.title, seeded.card.title);
  });

  it("live lookup ignores seed origin even when cw_conversation_id matches", () => {
    const seedCard = normalizeTicket({
      id: "c1",
      cw_conversation_id: "51001",
      cw_inbox_id: "9001",
      channel: "email",
      origin: "seed",
      status: "new",
      title: "Seed must stay",
      contact: { name: "Seed Guest" },
    });
    const livePayload = {
      event: "conversation_updated",
      conversation: {
        id: 51001,
        inbox_id: 156949,
        status: "open",
        created_at: 1730000910,
        meta: { sender: { name: "Live Guest" }, channel: "Channel::Email" },
        messages: [
          { id: 91002, content: "must not merge onto seed", message_type: 0, created_at: 1730000911 },
        ],
      },
    };
    const live = ingestPayload([seedCard], livePayload, { origin: "live" });
    assert.equal(live.created, true);
    assert.equal(live.card.id, "cw-156949-51001");
    assert.equal(live.card.origin, "live");
    const seedDoc = live.cards.find((c) => c.id === "c1");
    assert.equal(seedDoc.origin, "seed");
    assert.equal(seedDoc.title, "Seed must stay");
    assert.equal(seedDoc.cw_conversation_id, "51001");
  });

  it("maps every live inbox id in INBOX_CHANNEL_MAP", () => {
    assert.equal(INBOX_CHANNEL_MAP["156872"], "website");
    assert.equal(INBOX_CHANNEL_MAP["156878"], "messenger");
    assert.equal(INBOX_CHANNEL_MAP["156880"], "instagram");
    assert.equal(INBOX_CHANNEL_MAP["156949"], "email");
    assert.equal(INBOX_CHANNEL_MAP["156950"], "whatsapp");
    assert.equal(resolveChannel("156872"), "website");
    assert.equal(resolveChannel("156878"), "messenger");
    assert.equal(resolveChannel("156880"), "instagram");
    assert.equal(resolveChannel("156949"), "email");
    assert.equal(resolveChannel("156950"), "whatsapp");
  });

  it("board store ingests all four channel fixtures", () => {
    const store = createBoardStore();
    for (const [file] of channels) {
      store.upsertFromChatwoot(load(file));
    }
    const snap = store.snapshot();
    assert.equal(snap.cards.length, 4);
    assert.deepEqual(
      snap.cards.map((c) => c.channel).sort(),
      ["email", "instagram", "messenger", "whatsapp"]
    );
    assert.equal(snap.source.schema, "ks-ticket-v1");
  });

  it("requireApiToken fails closed when unset", () => {
    assert.throws(() => requireApiToken({}), /CHATWOOT_API_TOKEN/);
    assert.throws(() => requireApiToken({ CHATWOOT_API_TOKEN: "  " }), /CHATWOOT_API_TOKEN/);
    assert.equal(requireApiToken({ CHATWOOT_API_TOKEN: "test-token-not-real" }), "test-token-not-real");
  });
});
