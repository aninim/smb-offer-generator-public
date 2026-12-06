/* Chatwoot Cloud demo config — account + inbox → channel map.
 * Live inbox ids (account 197369): website 156872, messenger 156878,
 * instagram 156880, email 156949, whatsapp 156950.
 * Live Cloud payloads can also resolve via Channel::* type when inbox id is unknown.
 * API token is never stored here; read from CHATWOOT_API_TOKEN at runtime.
 */

"use strict";

const CHATWOOT_ACCOUNT_ID = "197369";
const CHATWOOT_BASE_URL = "https://app.chatwoot.com";

/** @type {Record<string, string>} inbox_id → channel */
const INBOX_CHANNEL_MAP = {
  // Live Chatwoot Cloud account 197369
  "156872": "website",
  "156878": "messenger",
  "156880": "instagram",
  "156949": "email",
  "156950": "whatsapp",
  // Synthetic fixture ids (tests only)
  "9001": "email",
  "9002": "whatsapp",
  "9003": "instagram",
};

/** Chatwoot channel_type / meta.channel → board channel (fallback when inbox id unknown). */
const CHANNEL_TYPE_MAP = Object.freeze({
  "Channel::FacebookPage": "messenger",
  "Channel::Instagram": "instagram",
  "Channel::Whatsapp": "whatsapp",
  "Channel::Email": "email",
  "Channel::WebWidget": "website",
});

const CHANNELS = Object.freeze(["email", "whatsapp", "messenger", "instagram", "website"]);

const COLUMNS = Object.freeze([
  { id: "new", label: "New" },
  { id: "owned", label: "Owned" },
  { id: "waiting", label: "Waiting" },
  { id: "follow_up", label: "Follow up" },
  { id: "done", label: "Done" },
]);

const TICKET_STATUSES = Object.freeze([
  "New",
  "Qualifying",
  "Warm lead",
  "Handed to staff",
  "Closed won",
  "Closed lost",
]);

const TOPICS = Object.freeze([
  "Surfboard",
  "Gear",
  "Repair",
  "Consignment",
  "Rental",
  "Other",
]);

function resolveChannel(inboxId, map) {
  const table = map || INBOX_CHANNEL_MAP;
  if (inboxId == null || inboxId === "") return null;
  const key = String(inboxId);
  if (table[key]) return table[key];
  return null;
}

function resolveChannelType(channelType) {
  if (channelType == null || channelType === "") return null;
  return CHANNEL_TYPE_MAP[String(channelType)] || null;
}

/**
 * Prefer inbox_id map; fall back to Chatwoot Channel::* on conversation/inbox.
 * @param {object|null} conversation
 * @param {object|null} [payload]
 * @param {Record<string, string>} [map]
 */
function resolveConversationChannel(conversation, payload, map) {
  const inboxId =
    conversation && conversation.inbox_id != null ? String(conversation.inbox_id) : null;
  const fromInbox = resolveChannel(inboxId, map);
  if (fromInbox) return fromInbox;

  const channelType =
    (conversation && conversation.meta && conversation.meta.channel) ||
    (conversation && conversation.channel_type) ||
    (payload && payload.inbox && (payload.inbox.channel_type || payload.inbox.channel)) ||
    null;
  return resolveChannelType(channelType);
}

function requireApiToken(env) {
  const source = env || process.env;
  const token = source.CHATWOOT_API_TOKEN;
  if (typeof token !== "string" || !token.trim()) {
    const err = new Error(
      "CHATWOOT_API_TOKEN is not set. Chatwoot poller/client refuses to start (fail closed)."
    );
    err.code = "CHATWOOT_TOKEN_MISSING";
    throw err;
  }
  return token.trim();
}

module.exports = {
  CHATWOOT_ACCOUNT_ID,
  CHATWOOT_BASE_URL,
  INBOX_CHANNEL_MAP,
  CHANNEL_TYPE_MAP,
  CHANNELS,
  COLUMNS,
  TICKET_STATUSES,
  TOPICS,
  resolveChannel,
  resolveChannelType,
  resolveConversationChannel,
  requireApiToken,
};
