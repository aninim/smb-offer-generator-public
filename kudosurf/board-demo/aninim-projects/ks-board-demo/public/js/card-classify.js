/* Deterministic topic + assignee from thread text / scorecard.
 * Keep in sync with server/lib/card-classify.js — no external AI.
 *
 * Assignees are id/role entries from ASSIGNEE_DIRECTORY (not a boolean).
 * Visible UI options today: Desk (shop staff) and Owner (James). More
 * owners can be added to the directory later without rewriting cards.
 */

export const TOPICS = Object.freeze([
  "Surfboard",
  "Gear",
  "Repair",
  "Consignment",
  "Rental",
  "Other",
]);

/** Extensible staff directory. Add another owner as {id, role:"owner", label, name}. */
export const ASSIGNEE_DIRECTORY = Object.freeze([
  Object.freeze({ id: "desk", role: "desk", label: "Desk" }),
  Object.freeze({ id: "owner-james", role: "owner", label: "Owner", name: "James" }),
]);

/** Visible assign options derived from directory roles (Desk + first Owner label). */
export const ASSIGNEES = Object.freeze(
  (() => {
    const desk = ASSIGNEE_DIRECTORY.find((a) => a.role === "desk");
    const owner = ASSIGNEE_DIRECTORY.find((a) => a.role === "owner");
    return [desk.label, owner.label];
  })()
);

const LEGACY_OWNERS = new Set([
  "unassigned",
  "alex (demo)",
  "sam (demo)",
  "jordan (demo)",
]);

function lower(s) {
  return String(s == null ? "" : s).toLowerCase();
}

/** Concatenate title, subject-ish fields, and thread / last message for keyword rules. */
export function cardTextBlob(card) {
  if (!card || typeof card !== "object") return "";
  const parts = [];
  if (card.title) parts.push(String(card.title));
  if (card.topic) parts.push(String(card.topic));
  if (card.last_message && card.last_message.text) parts.push(String(card.last_message.text));
  const thread = Array.isArray(card.thread) ? card.thread : [];
  for (const m of thread) {
    if (m && m.text) parts.push(String(m.text));
  }
  const labels = Array.isArray(card.labels) ? card.labels : [];
  for (const l of labels) parts.push(String(l));
  return parts.join("\n").toLowerCase();
}

export function directoryById(id) {
  return ASSIGNEE_DIRECTORY.find((a) => a.id === id) || null;
}

export function directoryByRole(role) {
  return ASSIGNEE_DIRECTORY.find((a) => a.role === role) || null;
}

export function directoryByLabel(label) {
  const n = String(label || "").trim().toLowerCase();
  if (!n) return null;
  if (n === "james") return directoryByRole("owner");
  return ASSIGNEE_DIRECTORY.find((a) => lower(a.label) === n) || null;
}

/** Supplier / partner / invoice / wholesale / B2B-style correspondence. */
export function isBusinessCorrespondence(card) {
  const text = cardTextBlob(card);
  const channel = String((card && card.channel) || "").toLowerCase();
  const businessKw =
    /\b(supplier|invoice|wholesale|partner|b2b|purchase\s*order|\bpo[#:\-\s]|net\s*30|distributor|vendor|proforma|tax\s*invoice|accounts?\s*payable|shipment\s*from|consignment\s*shipment|trade\s*account)\b/;
  if (!businessKw.test(text)) return false;
  if (channel === "email" || channel === "") return true;
  return /\b(invoice|supplier|wholesale|purchase\s*order|b2b)\b/.test(text);
}

export function inferAssigneeEntry(card) {
  const text = cardTextBlob(card);
  const sc = (card && card.scorecard) || {};
  const ownerEntry = directoryByRole("owner");
  const deskEntry = directoryByRole("desk");

  const asksOwner =
    /\b(speak (to|with) (the )?owner|talk (to|with) (the )?owner|ask (the )?owner|for (the )?owner|james|manager|owner please|need (the )?owner)\b/.test(
      text
    );

  const pricingOrConsign =
    /\b(price|pricing|how much|quote|offer|consign|consignment|trade[- ]?in|sell (my|this)|what('s| is) it worth)\b/.test(
      text
    ) || /\bconsign/.test(text);

  const hotSurfboard =
    !!(sc.surfboard) ||
    /\b(surfboard|shortboard|longboard|fish board|used board|second[- ]?hand board|buy (a |this )?board|looking (for|to buy) (a )?board)\b/.test(
      text
    );

  const hotLead =
    hotSurfboard &&
    (/\b(buy|purchase|interested|lead|urgent|asap|today|budget|available)\b/.test(text) ||
      sc.surfboard);

  if (isBusinessCorrespondence(card) || asksOwner || pricingOrConsign || hotLead) {
    return ownerEntry;
  }
  return deskEntry;
}

/** Display label for UI / legacy `owner` string: "Desk" | "Owner". */
export function inferAssignee(card) {
  return inferAssigneeEntry(card).label;
}

export function assigneesFromEntry(entry) {
  if (!entry) return [{ id: "desk", role: "desk" }];
  return [{ id: entry.id, role: entry.role }];
}

export function normalizeAssigneeEntry(raw) {
  if (raw == null || raw === "") return null;
  if (typeof raw === "object") {
    if (raw.id && directoryById(raw.id)) {
      const d = directoryById(raw.id);
      return { id: d.id, role: d.role };
    }
    if (raw.role === "owner" || raw.role === "desk") {
      const d = directoryByRole(raw.role);
      return d ? { id: d.id, role: d.role } : null;
    }
    const byLabel = directoryByLabel(raw.label || raw.name);
    return byLabel ? { id: byLabel.id, role: byLabel.role } : null;
  }
  const byLabel = directoryByLabel(raw);
  return byLabel ? { id: byLabel.id, role: byLabel.role } : null;
}

/** Normalize assignees[] from card, falling back to owner string / inference. */
export function normalizeAssignees(card) {
  if (!card || typeof card !== "object") {
    return assigneesFromEntry(directoryByRole("desk"));
  }
  if (Array.isArray(card.assignees) && card.assignees.length) {
    const out = [];
    const seen = new Set();
    for (const a of card.assignees) {
      const n = normalizeAssigneeEntry(a);
      if (n && !seen.has(n.id)) {
        seen.add(n.id);
        out.push(n);
      }
    }
    if (out.length) return out;
  }
  const fromOwner = normalizeAssigneeEntry(card.owner);
  if (fromOwner) return [fromOwner];
  return assigneesFromEntry(inferAssigneeEntry(card));
}

export function primaryAssigneeEntry(card) {
  const list = normalizeAssignees(card);
  const first = list[0];
  return directoryById(first.id) || directoryByRole(first.role) || directoryByRole("desk");
}

export function cardHasOwnerRole(card) {
  return normalizeAssignees(card).some((a) => a.role === "owner");
}

/**
 * Prefer stored topic when it is in TOPICS; else scorecard / keywords.
 * Lesson threads map to Other (KS does not sell lessons as an offering).
 */
export function inferTopic(card) {
  const stored = card && card.topic != null ? String(card.topic) : "";
  if (stored && TOPICS.includes(stored)) return stored;
  if (/^lesson$/i.test(stored)) return "Other";

  const sc = (card && card.scorecard) || {};
  if (sc.surfboard) return "Surfboard";
  if (sc.rental) return "Rental";
  if (sc.gear) return "Gear";

  const text = cardTextBlob(card);
  if (/\b(consign|consignment|trade[- ]?in)\b/.test(text)) return "Consignment";
  if (/\b(repair|ding|resin|fix my board|broken)\b/.test(text)) return "Repair";
  if (/\b(rent|rental|rentals|half[- ]?day rental)\b/.test(text)) return "Rental";
  if (/\b(surfboard|shortboard|longboard|board for sale|buy (a )?board)\b/.test(text)) {
    return "Surfboard";
  }
  if (/\b(gear|wetsuit|leash|fin|fins|wax|soft[- ]?top)\b/.test(text)) return "Gear";
  if (/\b(lesson|lessons|coach|instruct)\b/.test(text)) return "Other";
  return "Other";
}

/** Normalize any stored owner string to Desk | Owner (or null if unknown custom). */
export function normalizeAssignee(raw) {
  if (raw == null || raw === "") return null;
  const entry = normalizeAssigneeEntry(raw);
  if (entry) {
    const d = directoryById(entry.id);
    return d ? d.label : null;
  }
  const name = typeof raw === "object" ? String(raw.name || "") : String(raw);
  const n = name.trim();
  if (!n) return null;
  if (LEGACY_OWNERS.has(lower(n))) return null;
  return null;
}

function entryFromOverride(override) {
  if (override == null || override === "") return null;
  if (typeof override === "object") return normalizeAssigneeEntry(override);
  const byId = directoryById(override);
  if (byId) return byId;
  return directoryByLabel(override);
}

/** Effective assignee label for a card (override → stored Desk/Owner → infer). */
export function effectiveAssignee(card, override) {
  const fromOverride = entryFromOverride(override);
  if (fromOverride) return fromOverride.label;
  const stored = normalizeAssignee(card && card.owner);
  if (stored) return stored;
  if (Array.isArray(card && card.assignees) && card.assignees.length) {
    return primaryAssigneeEntry(card).label;
  }
  return inferAssignee(card);
}

export function effectiveAssigneeEntry(card, override) {
  const fromOverride = entryFromOverride(override);
  if (fromOverride) return fromOverride;
  return primaryAssigneeEntry(card);
}

export function effectiveTopic(card, override) {
  if (override && TOPICS.includes(override)) return override;
  return inferTopic(card);
}

/** Open = anything not done. */
export function isDoneStatus(card) {
  if (!card) return false;
  const st = String(card.status || card.column || "").toLowerCase();
  if (st === "done") return true;
  const ts = String(card.ticket_status || card.ticketStatus || "");
  return /^closed\s+(won|lost)$/i.test(ts);
}

/** Board column for a card: new/owned → open, waiting → waiting, follow_up → reminder. */
export function boardColumn(card) {
  if (isDoneStatus(card)) return "done";
  const st = String((card && (card.status || card.column)) || "").toLowerCase();
  if (st === "waiting") return "waiting";
  if (st === "follow_up") return "reminder";
  return "open";
}

export function countNewsletterOptIns(cards) {
  if (!Array.isArray(cards)) return 0;
  return cards.filter((c) => c && c.scorecard && c.scorecard.newsletter_opt_in === true).length;
}

function labelsOf(card) {
  return Array.isArray(card && card.labels) ? card.labels.map((l) => String(l).toLowerCase()) : [];
}

function scorecardOf(card) {
  return (card && card.scorecard && typeof card.scorecard === "object") ? card.scorecard : {};
}

/** Surfboard lead stage from scorecard.lead_stage or story labels. */
export function surfboardLeadStage(card) {
  const sc = scorecardOf(card);
  if (!sc.surfboard && String(card && card.topic || "").toLowerCase() !== "surfboard") {
    return null;
  }
  const stage = String(sc.lead_stage || "").toLowerCase();
  if (stage === "hot" || stage === "warm" || stage === "cold") return stage;
  const labels = labelsOf(card);
  if (labels.some((l) => l === "lead-hot" || l.includes("lead-hot"))) return "hot";
  if (labels.some((l) => l === "warm-lead" || l.includes("warm-lead"))) return "warm";
  if (labels.some((l) => l === "cold-lead" || l.includes("cold-lead"))) return "cold";
  return null;
}

export function isRackQrScan(card) {
  const sc = scorecardOf(card);
  if (sc.rack_qr_scan === true) return true;
  return labelsOf(card).some((l) => /^rack:/.test(l) || l.includes("source-qr"));
}

export function isAutoAnswered(card) {
  const sc = scorecardOf(card);
  if (sc.auto_answered === true) return true;
  if (sc.handed_to_staff === true) return false;
  const labels = labelsOf(card);
  if (labels.includes("bot-escalated")) return false;
  return sc.bot_touched === true && !labels.includes("bot-escalated");
}

export function isHandedToStaff(card) {
  const sc = scorecardOf(card);
  if (sc.handed_to_staff === true) return true;
  return labelsOf(card).includes("bot-escalated");
}

function median(nums) {
  if (!nums.length) return null;
  const sorted = nums.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2) return sorted[mid];
  return Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

/**
 * Deterministic Owner overview KPIs from demo/sample cards.
 * Uses scorecard + labels already on story cards (no external AI).
 */
export function computeOwnerOverviewMetrics(cards) {
  const list = Array.isArray(cards) ? cards.filter(Boolean) : [];
  const byChannel = {
    email: 0,
    whatsapp: 0,
    messenger: 0,
    instagram: 0,
    website: 0,
  };
  for (const c of list) {
    const ch = String(c.channel || "").toLowerCase();
    if (Object.prototype.hasOwnProperty.call(byChannel, ch)) byChannel[ch] += 1;
  }

  let autoAnswered = 0;
  let handedToStaff = 0;
  const leadStages = { hot: 0, warm: 0, cold: 0 };
  let rackQrScans = 0;
  const firstReplyMins = [];
  let warmFollowupsDone = 0;
  let ownerItemsWaiting = 0;

  for (const c of list) {
    const sc = scorecardOf(c);
    if (isAutoAnswered(c) && !isHandedToStaff(c)) autoAnswered += 1;
    if (isHandedToStaff(c)) handedToStaff += 1;
    const stage = surfboardLeadStage(c);
    if (stage) leadStages[stage] += 1;
    if (isRackQrScan(c)) rackQrScans += 1;
    if (typeof sc.first_reply_minutes === "number" && Number.isFinite(sc.first_reply_minutes)) {
      firstReplyMins.push(sc.first_reply_minutes);
    }
    if (sc.warm_followup_done === true) warmFollowupsDone += 1;
    if (!isDoneStatus(c) && cardHasOwnerRole(c)) ownerItemsWaiting += 1;
  }

  return {
    totalConversations: list.length,
    byChannel,
    autoAnswered,
    handedToStaff,
    leadStages,
    rackQrScans,
    medianFirstReplyMinutes: median(firstReplyMins),
    warmFollowupsDone,
    newsletterOptIns: countNewsletterOptIns(list),
    ownerItemsWaiting,
  };
}
