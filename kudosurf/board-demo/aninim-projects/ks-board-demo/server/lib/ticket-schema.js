/* KS demo ticket / conversation card schema (PLAN §1). */

"use strict";

const {
  CHANNELS,
  COLUMNS,
  TICKET_STATUSES,
  TOPICS,
} = require("./chatwoot-config");
const {
  inferAssigneeEntry,
  assigneesFromEntry,
  normalizeAssignees,
  primaryAssigneeEntry,
} = require("./card-classify");

const COLUMN_IDS = COLUMNS.map((c) => c.id);
const OUTCOMES = Object.freeze([
  "enquired",
  "lead_handed",
  "sale_bot_first",
  "waitlist",
  "missed_q",
  "closed_no_sale",
  "spam",
  null,
]);

function emptyScorecard() {
  return {
    surfboard: false,
    after_hours: false,
    bot_touched: false,
    rental: false,
    lesson: false,
    gear: false,
    missed_question: false,
    newsletter_opt_in: false,
  };
}

function normalizeContact(raw) {
  const c = raw && typeof raw === "object" ? raw : {};
  const out = { name: String(c.name || "Unknown").slice(0, 200) };
  if (c.email) out.email = String(c.email).slice(0, 200);
  if (c.phone) out.phone = String(c.phone).slice(0, 64);
  if (c.ig_handle) out.ig_handle = String(c.ig_handle).slice(0, 100);
  if (c.identifier) out.identifier = String(c.identifier).slice(0, 200);
  if (c.id != null && String(c.id).trim() !== "") out.id = String(c.id).slice(0, 64);
  return out;
}

function normalizeLastMessage(raw) {
  if (!raw || typeof raw !== "object") return null;
  return {
    text: String(raw.text || "").slice(0, 2000),
    at: raw.at || null,
    direction: raw.direction === "outgoing" ? "outgoing" : "incoming",
  };
}

function normalizeThread(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.slice(-40).map((m) => {
    const out = {
      text: String(m.text || "").slice(0, 2000),
      at: m.at || null,
      direction: m.direction === "outgoing" ? "outgoing" : "incoming",
      private: !!m.private,
    };
    if (m.id != null && m.id !== "") out.id = String(m.id);
    return out;
  });
}

function normalizeScorecard(raw) {
  const base = emptyScorecard();
  if (!raw || typeof raw !== "object") return base;
  for (const key of Object.keys(base)) {
    if (typeof raw[key] === "boolean") base[key] = raw[key];
  }
  return base;
}

/**
 * Validate / normalize a ticket card. Throws on hard failures.
 * @returns {object} normalized card
 */
function normalizeTicket(input) {
  if (!input || typeof input !== "object") throw new Error("ticket must be an object");

  const channel = String(input.channel || "");
  if (!CHANNELS.includes(channel)) {
    throw new Error("invalid channel: " + channel);
  }

  const status = String(input.status || "new");
  if (!COLUMN_IDS.includes(status)) {
    throw new Error("invalid status/column: " + status);
  }

  let ticketStatus = input.ticket_status != null ? String(input.ticket_status) : "New";
  if (!TICKET_STATUSES.includes(ticketStatus)) {
    ticketStatus = "New";
  }

  let topic = input.topic != null ? String(input.topic) : null;
  if (topic && !TOPICS.includes(topic)) topic = "Other";

  const cwId = input.cw_conversation_id;
  if (cwId == null || cwId === "") {
    throw new Error("cw_conversation_id is required");
  }

  // Assignees: list of {id, role}. Derive from input or owner string; never a boolean.
  let assignees = normalizeAssignees({
    assignees: input.assignees,
    owner: input.owner,
    channel,
    title: input.title,
    topic,
    last_message: input.last_message,
    thread: input.thread,
    labels: input.labels,
    scorecard: input.scorecard,
  });
  if (!assignees.length) {
    assignees = assigneesFromEntry(inferAssigneeEntry({ channel, title: input.title, topic }));
  }
  const primary = primaryAssigneeEntry({ assignees, owner: input.owner });
  const ownerLabel = primary ? primary.label : "Desk";

  const card = {
    id: input.id != null ? String(input.id) : null,
    cw_conversation_id: String(cwId),
    cw_inbox_id: input.cw_inbox_id != null ? String(input.cw_inbox_id) : null,
    channel,
    title: String(input.title || "Untitled").slice(0, 300),
    contact: normalizeContact(input.contact),
    status,
    ticket_status: ticketStatus,
    topic,
    owner: ownerLabel,
    assignees,
    created_at: input.created_at || null,
    updated_at: input.updated_at || null,
    last_message: normalizeLastMessage(input.last_message),
    thread: normalizeThread(input.thread),
    labels: Array.isArray(input.labels) ? input.labels.map(String).slice(0, 50) : [],
    outcome: OUTCOMES.includes(input.outcome) ? input.outcome : null,
    scorecard: normalizeScorecard(input.scorecard),
    origin: input.origin === "live" ? "live" : input.origin === "seed" ? "seed" : "live",
    demo_tag: input.demo_tag != null ? String(input.demo_tag).slice(0, 100) : null,
    contactKey:
      input.contactKey != null && String(input.contactKey).trim() !== ""
        ? String(input.contactKey).slice(0, 200)
        : null,
    links: Array.isArray(input.links) ? input.links.slice(0, 20) : [],
    v: Number.isFinite(input.v) ? Number(input.v) : 1,
  };

  if (card.scorecard.surfboard && !card.topic) card.topic = "Surfboard";
  if (card.scorecard.rental && !card.topic) card.topic = "Rental";
  if (card.scorecard.gear && !card.topic) card.topic = "Gear";
  // Legacy Lesson topic → Other (KS does not sell lessons as an offering).
  if (card.topic === "Lesson") card.topic = "Other";

  return card;
}

module.exports = {
  COLUMN_IDS,
  OUTCOMES,
  emptyScorecard,
  normalizeTicket,
  normalizeContact,
  normalizeLastMessage,
};
