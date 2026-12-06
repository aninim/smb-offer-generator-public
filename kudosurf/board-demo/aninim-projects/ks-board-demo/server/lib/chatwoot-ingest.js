/* Pure Chatwoot → KS ticket ingest library (Spark-safe).
 *
 * Normalizes webhook or API conversation payloads and upserts by cw_conversation_id.
 * No Cloud Function hosting here — Blaze is required for a public HTTPS webhook on Firebase.
 */

"use strict";

const { resolveConversationChannel, INBOX_CHANNEL_MAP } = require("./chatwoot-config");
const { normalizeTicket, emptyScorecard } = require("./ticket-schema");
const {
  inferAssigneeEntry,
  assigneesFromEntry,
  inferTopic,
} = require("./card-classify");

function pickConversation(payload) {
  if (!payload || typeof payload !== "object") return null;
  if (payload.conversation && typeof payload.conversation === "object") return payload.conversation;
  if (payload.id != null && (payload.inbox_id != null || payload.meta)) return payload;
  return null;
}

/**
 * Chatwoot list payloads often only embed the latest row in `messages` (which can
 * be an activity) and put the real customer text on `last_non_activity_message`.
 */
function conversationMessageList(conversation) {
  const out = [];
  const seen = new Set();
  function push(msg) {
    if (!msg || typeof msg !== "object") return;
    if (msg.id != null && msg.id !== "") {
      const key = String(msg.id);
      if (seen.has(key)) return;
      seen.add(key);
    }
    out.push(msg);
  }
  const msgs = conversation && (conversation.messages || conversation.payload);
  if (Array.isArray(msgs)) {
    for (const m of msgs) push(m);
  }
  if (conversation && conversation.last_non_activity_message) {
    push(conversation.last_non_activity_message);
  }
  return out;
}

function pickMessage(payload, conversation) {
  if (payload && payload.message && typeof payload.message === "object" && !isNoiseMessage(payload.message)) {
    return payload.message;
  }
  if (
    payload &&
    payload.content != null &&
    payload.message_type != null &&
    !isNoiseMessage(payload)
  ) {
    return payload;
  }
  const msgs = conversationMessageList(conversation);
  if (msgs.length) {
    for (let i = msgs.length - 1; i >= 0; i--) {
      if (!isNoiseMessage(msgs[i])) return msgs[i];
    }
  }
  return null;
}

function pickLatestIncomingMessage(payload, conversation) {
  const msgs = conversationMessageList(conversation);
  if (msgs.length) {
    for (let i = msgs.length - 1; i >= 0; i--) {
      if (isIncomingCustomerMessage(msgs[i])) return msgs[i];
    }
  }
  const fallback = pickMessage(payload, conversation);
  if (fallback && isIncomingCustomerMessage(fallback)) return fallback;
  return null;
}

function pickContact(payload, conversation) {
  const meta = (conversation && conversation.meta) || {};
  const sender = meta.sender || meta.contact || null;
  const contact = (payload && payload.contact) || sender || (conversation && conversation.contact) || {};
  const out = {
    name: contact.name || contact.available_name || "Unknown",
    email: contact.email || undefined,
    phone: contact.phone_number || contact.phone || undefined,
    ig_handle:
      contact.identifier && String(contact.identifier).startsWith("@")
        ? contact.identifier
        : contact.additional_attributes && contact.additional_attributes.social_profiles
          ? contact.additional_attributes.social_profiles.instagram
          : undefined,
  };
  if (contact.id != null && String(contact.id).trim() !== "") {
    out.id = contact.id;
  }
  if (contact.identifier != null && String(contact.identifier).trim() !== "") {
    out.identifier = String(contact.identifier).trim();
  }
  return out;
}

/**
 * Stable contact key for grouping previous tickets.
 * Prefer Chatwoot contact id; else email / phone / identifier. Never name alone.
 */
function mintContactKey(contact) {
  if (!contact || typeof contact !== "object") return null;
  if (contact.id != null && String(contact.id).trim() !== "") {
    return "cwcontact:" + String(contact.id).trim();
  }
  if (contact.email != null && String(contact.email).trim() !== "") {
    return "email:" + String(contact.email).trim().toLowerCase();
  }
  const phoneRaw = contact.phone != null ? contact.phone : contact.phone_number;
  if (phoneRaw != null && String(phoneRaw).trim() !== "") {
    const digits = String(phoneRaw).replace(/\D+/g, "");
    if (digits) return "phone:" + digits;
  }
  if (contact.identifier != null && String(contact.identifier).trim() !== "") {
    return "identifier:" + String(contact.identifier).trim();
  }
  return null;
}

function messageDirection(msg) {
  if (!msg) return "incoming";
  // Chatwoot: 0 incoming, 1 outgoing, 2 activity
  if (msg.message_type === 1 || msg.message_type === "outgoing") return "outgoing";
  return "incoming";
}

function messageText(msg) {
  if (!msg) return "";
  return String(msg.content || msg.processed_message_content || "").trim();
}

/** Chatwoot assignment / policy activity text (sometimes lacks message_type on stale docs). */
function looksLikeActivityContent(msg) {
  const text = messageText(msg) || (msg && msg.text != null ? String(msg.text).trim() : "");
  if (!text) return false;
  if (/^Assigned to .+ by /i.test(text)) return true;
  return false;
}

/** Activity / template / system / private notes — not customer thread or snippet. */
function isNoiseMessage(msg) {
  if (!msg) return true;
  if (msg.private) return true;
  const mt = msg.message_type;
  if (mt === 2 || mt === "activity") return true;
  const bad = { activity: true, template: true, system: true };
  if (typeof mt === "string" && bad[mt.toLowerCase()]) return true;
  const ct = msg.content_type;
  if (typeof ct === "string" && bad[ct.toLowerCase()]) return true;
  if (looksLikeActivityContent(msg)) return true;
  return false;
}

function isIncomingCustomerMessage(msg) {
  if (isNoiseMessage(msg)) return false;
  const mt = msg.message_type;
  return mt === 0 || mt === "incoming";
}

function normalizeThreadMessage(msg) {
  if (!msg || isNoiseMessage(msg)) return null;
  const direction = messageDirection(msg);
  const text = messageText(msg);
  return {
    id: msg.id != null ? String(msg.id) : undefined,
    text,
    at: msg.created_at
      ? new Date(typeof msg.created_at === "number" ? msg.created_at * 1000 : msg.created_at).toISOString()
      : null,
    direction,
    private: !!msg.private,
  };
}

/** Dedupe by Chatwoot message id (entries without id are kept in order). */
function dedupeThreadMessages(messages) {
  const out = [];
  const seen = new Set();
  for (const msg of messages || []) {
    if (!msg) continue;
    if (msg.id != null && msg.id !== "") {
      const key = String(msg.id);
      if (seen.has(key)) continue;
      seen.add(key);
    }
    out.push(msg);
  }
  return out;
}

function buildThread(payload, conversation) {
  const rawList = conversationMessageList(conversation);
  const normalized = [];
  if (rawList.length) {
    for (const m of rawList) {
      const n = normalizeThreadMessage(m);
      if (n) normalized.push(n);
    }
  }
  if (!normalized.length) {
    const msg = pickMessage(payload, conversation);
    const n = normalizeThreadMessage(msg);
    if (n) normalized.push(n);
  }
  return dedupeThreadMessages(normalized);
}

/** Drop stale activity rows already stored on a card thread / last_message. */
function isNoiseThreadEntry(entry) {
  if (!entry) return true;
  if (entry.private) return true;
  return looksLikeActivityContent(entry);
}

function applyLabels(labels, scorecard) {
  const list = Array.isArray(labels) ? labels.map(String) : [];
  const sc = scorecard || emptyScorecard();
  for (const label of list) {
    const l = label.toLowerCase();
    if (l.includes("surfboard") || l === "lead-surfboard") sc.surfboard = true;
    if (l.includes("rental")) sc.rental = true;
    if (l.includes("lesson")) sc.lesson = true;
    if (l.includes("gear")) sc.gear = true;
    if (l.includes("after-hours") || l.includes("after_hours")) sc.after_hours = true;
    if (l.includes("bot")) sc.bot_touched = true;
    if (l.includes("missed")) sc.missed_question = true;
  }
  return { labels: list, scorecard: sc };
}

function isChannelTypeString(value) {
  return typeof value === "string" && /^Channel::/i.test(value.trim());
}

/** Live tickets: stable Chatwoot-keyed ids. Seed fixtures keep cN. */
function mintTicketId(mapped, options) {
  const opts = options || {};
  const origin = opts.origin || mapped.origin || "live";
  if (origin === "seed") {
    const nextId = opts.nextId != null ? opts.nextId : 1;
    return { id: "c" + nextId, nextId: nextId + 1 };
  }
  const inbox =
    mapped.cw_inbox_id != null && mapped.cw_inbox_id !== ""
      ? String(mapped.cw_inbox_id)
      : "unknown";
  return {
    id: "cw-" + inbox + "-" + String(mapped.cw_conversation_id),
    nextId: opts.nextId,
  };
}

/**
 * Map a Chatwoot webhook/API payload into a partial ticket (pre-normalize).
 */
function mapChatwootPayload(payload, options) {
  const opts = options || {};
  const inboxMap = opts.inboxMap || INBOX_CHANNEL_MAP;
  const conversation = pickConversation(payload);
  if (!conversation || conversation.id == null) {
    const err = new Error("Chatwoot payload missing conversation.id");
    err.code = "INGEST_BAD_PAYLOAD";
    throw err;
  }

  const inboxId = conversation.inbox_id != null ? String(conversation.inbox_id) : null;
  let channel = resolveConversationChannel(conversation, payload, inboxMap);
  if (!channel && opts.fallbackChannel) channel = opts.fallbackChannel;
  if (!channel) {
    const err = new Error(
      "Unknown Chatwoot inbox_id / channel_type (not in inbox or Channel::* map): " + inboxId
    );
    err.code = "INGEST_UNKNOWN_INBOX";
    err.inbox_id = inboxId;
    throw err;
  }

  const thread = buildThread(payload, conversation);
  const incomingRaw = pickLatestIncomingMessage(payload, conversation);
  const snippet = normalizeThreadMessage(incomingRaw);
  const contact = pickContact(payload, conversation);
  const contactKey = mintContactKey(contact);
  const direction = (snippet && snippet.direction) || "incoming";
  const text = (snippet && snippet.text) || "";
  const labelsRaw = conversation.labels || (payload && payload.labels) || [];
  const { labels, scorecard } = applyLabels(labelsRaw, emptyScorecard());

  // Inbound → Open lane (`new`). Desk/Owner is a separate assignee field.
  let status = "new";
  // Do not auto-done on Chatwoot resolved (PLAN mapping).
  const cwStatus = conversation.status;
  if (cwStatus === "resolved" && opts.resolvedToDone) {
    status = "done";
  }

  const titleBits = [contact.name];
  if (text) titleBits.push(text.slice(0, 80));
  // Prefer mail subject; never use Channel::* (meta.channel) as the title.
  // Never append activity/system text — snippet/title fall back to latest incoming only.
  const mailSubject =
    conversation.additional_attributes && conversation.additional_attributes.mail_subject;
  const subject =
    mailSubject && !isChannelTypeString(mailSubject) ? String(mailSubject).slice(0, 300) : null;
  const title = subject || titleBits.filter(Boolean).join(" · ");

  const draft = {
    channel,
    title: title || "Untitled",
    contact,
    last_message: text
      ? {
          text,
          at: snippet && snippet.at,
          direction,
        }
      : null,
    thread,
    labels,
    scorecard,
  };
  // Auto-assign on arrival: Desk (default) or Owner for business email /
  // hot surfboard / pricing / consignment / asked-for-owner. Ignore Chatwoot names.
  const assigneeEntry = inferAssigneeEntry(draft);
  const owner = assigneeEntry.label;
  const assignees = assigneesFromEntry(assigneeEntry);
  const topic = inferTopic(draft);

  return {
    cw_conversation_id: String(conversation.id),
    cw_inbox_id: inboxId,
    channel,
    title: title || "Untitled",
    contact,
    contactKey: contactKey || null,
    status,
    ticket_status: "New",
    owner,
    assignees,
    topic,
    created_at: conversation.created_at
      ? new Date(
          typeof conversation.created_at === "number" ? conversation.created_at * 1000 : conversation.created_at
        ).toISOString()
      : null,
    // updated_at is stamped only when upsertTicket detects a real content change
    updated_at: null,
    last_message: text
      ? {
          text,
          at: snippet && snippet.at,
          direction,
        }
      : null,
    thread,
    labels,
    scorecard,
    origin: opts.origin || "live",
    demo_tag: opts.demo_tag || null,
    links: [],
    _direction: direction,
  };
}

/**
 * Canonical subset for change detection. Ignores wall-clock updated_at and v.
 */
function ticketContentFingerprint(card) {
  const c = card && typeof card === "object" ? card : {};
  const labels = Array.isArray(c.labels) ? c.labels.map(String).slice().sort() : [];
  return JSON.stringify({
    cw_conversation_id: c.cw_conversation_id != null ? String(c.cw_conversation_id) : "",
    cw_inbox_id: c.cw_inbox_id != null ? String(c.cw_inbox_id) : "",
    channel: c.channel || "",
    title: c.title || "",
    status: c.status || "",
    ticket_status: c.ticket_status || "",
    owner:
      c.owner == null || c.owner === ""
        ? ""
        : typeof c.owner === "object"
          ? String(c.owner.name || "")
          : String(c.owner),
    assignees: Array.isArray(c.assignees)
      ? c.assignees.map((a) => ({
          id: a && a.id != null ? String(a.id) : "",
          role: a && a.role != null ? String(a.role) : "",
        }))
      : [],
    origin: c.origin || "",
    demo_tag: c.demo_tag || null,
    contact: c.contact || {},
    contactKey: c.contactKey || null,
    last_message: c.last_message || null,
    thread: c.thread || [],
    labels,
    scorecard: c.scorecard || {},
    created_at: c.created_at || null,
    links: c.links || [],
    outcome: c.outcome || null,
    topic: c.topic || null,
  });
}

function ticketsContentEqual(a, b) {
  return ticketContentFingerprint(a) === ticketContentFingerprint(b);
}

/**
 * Upsert into a card list by cw_conversation_id.
 * Returns { cards, card, created }.
 */
function upsertTicket(cards, mapped, options) {
  const opts = options || {};
  const list = Array.isArray(cards) ? cards.slice() : [];
  const mappedOrigin = mapped.origin || opts.origin || "live";
  // Live upserts must never merge onto origin=seed docs (fixture collision guard).
  const existingIdx = list.findIndex((c) => {
    if (!c || String(c.cw_conversation_id) !== String(mapped.cw_conversation_id)) return false;
    if (mappedOrigin !== "seed" && c.origin === "seed") return false;
    if (mappedOrigin === "seed" && c.origin === "live") return false;
    return true;
  });

  let merged;
  if (existingIdx >= 0) {
    const prev = list[existingIdx];
    const keepStatus =
      prev.status && prev.status !== "new" && mapped._direction === "incoming" ? prev.status : mapped.status;
    const prevThread = (prev.thread || []).filter((m) => !isNoiseThreadEntry(m));
    const mergedThread = dedupeThreadMessages([...prevThread, ...(mapped.thread || [])]).slice(-40);
    const prevSnippet =
      prev.last_message && !isNoiseThreadEntry(prev.last_message) ? prev.last_message : null;
    // Inbound on already-owned card: bump last_message, keep column.
    if (mapped._direction === "incoming" && prev.status && prev.status !== "new") {
      merged = {
        ...prev,
        title: mapped.title || prev.title,
        last_message: mapped.last_message || prevSnippet,
        // Keep prev timestamps until we know content changed.
        updated_at: prev.updated_at,
        labels: Array.from(new Set([...(prev.labels || []), ...(mapped.labels || [])])),
        scorecard: { ...emptyScorecard(), ...(prev.scorecard || {}), ...(mapped.scorecard || {}) },
        thread: mergedThread,
        contact: { ...prev.contact, ...mapped.contact },
        contactKey: mapped.contactKey || prev.contactKey || null,
        channel: mapped.channel || prev.channel,
        cw_inbox_id: mapped.cw_inbox_id || prev.cw_inbox_id,
        status: keepStatus,
        v: prev.v || 1,
      };
    } else {
      merged = {
        ...prev,
        ...mapped,
        status: keepStatus,
        id: prev.id,
        last_message: mapped.last_message || prevSnippet,
        thread: mergedThread,
        labels: Array.from(new Set([...(prev.labels || []), ...(mapped.labels || [])])),
        scorecard: { ...emptyScorecard(), ...(prev.scorecard || {}), ...(mapped.scorecard || {}) },
        updated_at: prev.updated_at,
        v: prev.v || 1,
      };
    }
    delete merged._direction;
    let card = normalizeTicket(merged);
    if (ticketsContentEqual(prev, card)) {
      list[existingIdx] = card;
      return { cards: list, card, created: false, unchanged: true };
    }
    card = normalizeTicket({
      ...merged,
      updated_at: new Date().toISOString(),
      v: (prev.v || 1) + 1,
    });
    list[existingIdx] = card;
    return { cards: list, card, created: false, unchanged: false };
  }

  const minted = mintTicketId(mapped, opts);
  const draft = {
    ...mapped,
    id: minted.id,
    updated_at: mapped.updated_at || new Date().toISOString(),
    v: 1,
  };
  delete draft._direction;
  const card = normalizeTicket(draft);
  list.push(card);
  return { cards: list, card, created: true, nextId: minted.nextId, unchanged: false };
}

function ingestPayload(cards, payload, options) {
  const mapped = mapChatwootPayload(payload, options);
  return upsertTicket(cards, mapped, options);
}

module.exports = {
  mapChatwootPayload,
  upsertTicket,
  ingestPayload,
  pickConversation,
  applyLabels,
  dedupeThreadMessages,
  mintTicketId,
  mintContactKey,
  pickContact,
  ticketContentFingerprint,
  ticketsContentEqual,
  isChannelTypeString,
};
