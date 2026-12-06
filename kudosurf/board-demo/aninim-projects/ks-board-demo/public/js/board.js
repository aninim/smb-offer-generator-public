/* KS demo board chrome — one filter row (Done | All | channels … topic | Owner overview),
 * Open / Waiting / Reminder columns on the left 2/3, reading pane on the right 1/3.
 */

import { suggestedReplyForCard } from "./reply-templates.js";
import { hasBlockingReply, canQueueLiveReply } from "./reply-blocking.js";
import { previousTicketsFor, previousTicketContext } from "./previous-tickets.js";
import {
  TOPICS,
  ASSIGNEES,
  ASSIGNEE_DIRECTORY,
  effectiveAssignee,
  effectiveAssigneeEntry,
  effectiveTopic,
  isDoneStatus,
  boardColumn,
  cardHasOwnerRole,
  computeOwnerOverviewMetrics,
  assigneesFromEntry,
} from "./card-classify.js";

const ICONS = {
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
  whatsapp: '<path d="M4 20l1.3-4.2A8 8 0 1 1 8.4 18.8z"/><path d="M9.5 9c0 3 2.5 5.5 5.5 5.5"/>',
  messenger:
    '<path d="M12 3.5c-4.7 0-8.5 3.4-8.5 7.6 0 2.4 1.2 4.5 3.1 5.9V20l2.9-1.6c.8.2 1.6.3 2.5.3 4.7 0 8.5-3.4 8.5-7.6S16.7 3.5 12 3.5z"/><path d="M8.5 12.5l2.4-2.6 2.4 1.8 2.2-1.8"/>',
  instagram: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><path d="M17 7.01v.01"/>',
  website: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><path d="M7.5 8v.01"/>',
};

const CHANNELS = {
  email: { name: "Email", color: "var(--ch-email)", icon: "mail" },
  whatsapp: { name: "WhatsApp", color: "var(--ch-whatsapp)", icon: "whatsapp" },
  messenger: { name: "Messenger", color: "var(--ch-messenger)", icon: "messenger" },
  instagram: { name: "Instagram", color: "var(--ch-instagram)", icon: "instagram" },
  website: { name: "Site chat", color: "var(--ch-website)", icon: "website" },
};

/** Board columns. new/owned → Open, waiting → Waiting, follow_up → Reminder.
 * Done is not a column; it is the Done chip in the filter row. */
const BOARD_COLUMNS = [
  { id: "open", label: "Open" },
  { id: "waiting", label: "Waiting" },
  { id: "reminder", label: "Reminder" },
];

/** Kept for app.js / tests that still pass columns into paintBoard. */
const DEFAULT_COLUMNS = BOARD_COLUMNS.map((t) => ({ ...t }));

const LS_KEY = "ks-board-demo-ui-v1";

/** Done chip: off = open board (three columns), on = done cards. */
let doneView = false;
let channelFilter = "all";
let topicFilter = "all";
/** Owner overview: pilot KPI dashboard (not a second filtered inbox). */
let ownerOverview = false;
let selectedId = null;
let boardCards = [];
let replyStatusByTicket = {};
let sendHandler = null;
/** Per-ticket reply drafts. Keyed by ticket id; survives card switches. */
const draftByTicketId = Object.create(null);

/** Client-side overrides (tickets are Firestore read-only for clients). */
let uiState = { opened: {}, assignee: {}, topic: {} };

function loadUiState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      uiState = {
        opened: parsed.opened && typeof parsed.opened === "object" ? parsed.opened : {},
        assignee: parsed.assignee && typeof parsed.assignee === "object" ? parsed.assignee : {},
        topic: parsed.topic && typeof parsed.topic === "object" ? parsed.topic : {},
      };
    }
  } catch (_) {
    /* ignore */
  }
}

function saveUiState() {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(uiState));
  } catch (_) {
    /* ignore */
  }
}

loadUiState();

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
  );
}

function ico(n, s) {
  s = s || 14;
  return (
    '<svg class="ic" viewBox="0 0 24 24" width="' +
    s +
    '" height="' +
    s +
    '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    (ICONS[n] || "") +
    "</svg>"
  );
}

function chChip(key, text) {
  const ch = CHANNELS[key];
  if (!ch) return '<span class="chip">' + esc(text || key) + "</span>";
  return (
    '<span class="chip tint" style="--c:' +
    ch.color +
    '"><span class="ci">' +
    ico(ch.icon, 13) +
    "</span>" +
    esc(text || ch.name) +
    "</span>"
  );
}

function originBadge(card) {
  const origin = card && card.origin != null ? String(card.origin) : "";
  if (origin === "live") {
    return '<span class="origin-badge live" title="Live Chatwoot">LIVE</span>';
  }
  return '<span class="origin-badge demo" title="Demo / fixture">DEMO</span>';
}

function topicChip(label) {
  return (
    '<span class="chip" style="--c:var(--info)"><span class="ci">' +
    ico("tag", 12) +
    "</span>" +
    esc(label) +
    "</span>"
  );
}

function channelColor(key) {
  return (CHANNELS[key] && CHANNELS[key].color) || "var(--ch-email)";
}

function cardAssignee(card) {
  return effectiveAssignee(card, uiState.assignee[card.id]);
}

function cardTopic(card) {
  return effectiveTopic(card, uiState.topic[card.id]);
}

function isUnread(card) {
  if (!card || !card.id) return false;
  return !uiState.opened[card.id];
}

function markOpened(id) {
  if (!id) return;
  uiState.opened[id] = true;
  saveUiState();
}

function cardForOwnerCheck(card) {
  const override = uiState.assignee[card.id];
  if (override) {
    const entry = effectiveAssigneeEntry(card, override);
    return { ...card, assignees: assigneesFromEntry(entry), owner: entry.label };
  }
  return card;
}

function enrichCard(card) {
  if (!card) return card;
  const entry = effectiveAssigneeEntry(card, uiState.assignee[card.id]);
  return {
    ...card,
    _assignee: entry.label,
    _assigneeEntry: entry,
    _topic: cardTopic(card),
    _unread: isUnread(card),
    _done: isDoneStatus(card),
    _col: boardColumn(card),
    _isOwner: cardHasOwnerRole(cardForOwnerCheck(card)),
  };
}

function filteredCards() {
  return boardCards
    .map(enrichCard)
    .filter((c) => {
      if (!c) return false;
      if (doneView ? !c._done : c._done) return false;
      if (channelFilter !== "all" && c.channel !== channelFilter) return false;
      if (topicFilter !== "all" && c._topic !== topicFilter) return false;
      return true;
    });
}

/** Cards in the current status view (open board or done), before channel/topic filters. */
function cardsInStatusView(cards) {
  return cards.filter((c) => c && isDoneStatus(c) === doneView);
}

function barRows(entries, maxOverride) {
  const max = maxOverride || Math.max(1, ...entries.map((e) => e.value));
  return entries
    .map((e) => {
      const pct = Math.round((e.value / max) * 100);
      return (
        '<div class="ov-bar-row"><span class="ov-bar-lab">' +
        esc(e.label) +
        '</span><span class="ov-bar-track"><span class="ov-bar-fill" style="width:' +
        pct +
        '%"></span></span><span class="ov-bar-n">' +
        e.value +
        "</span></div>"
      );
    })
    .join("");
}

function renderOwnerOverview(cards) {
  const m = computeOwnerOverviewMetrics(cards);
  const chEntries = [
    { label: "Email", value: m.byChannel.email },
    { label: "WhatsApp", value: m.byChannel.whatsapp },
    { label: "Messenger", value: m.byChannel.messenger },
    { label: "Instagram", value: m.byChannel.instagram },
    { label: "Site chat", value: m.byChannel.website },
  ];
  const leadEntries = [
    { label: "Hot", value: m.leadStages.hot },
    { label: "Warm", value: m.leadStages.warm },
    { label: "Cold", value: m.leadStages.cold },
  ];
  const handleEntries = [
    { label: "Auto-answered", value: m.autoAnswered },
    { label: "Handed to staff", value: m.handedToStaff },
  ];
  const replyLabel =
    m.medianFirstReplyMinutes == null ? "—" : m.medianFirstReplyMinutes + " min";

  return (
    '<section class="owner-overview" id="owner-overview" aria-label="Owner overview">' +
    '<header class="ov-head"><div><h2>Owner overview</h2>' +
    '<p class="ov-sub">Pilot dashboard · numbers from demo sample cards</p></div>' +
    '<button type="button" class="btn" id="overview-back">Back to inbox</button></header>' +
    '<div class="ov-tiles">' +
    '<article class="ov-tile"><span class="ov-tile-lab">Conversations</span><strong class="ov-tile-val">' +
    m.totalConversations +
    "</strong></article>" +
    '<article class="ov-tile"><span class="ov-tile-lab">Rack QR scans</span><strong class="ov-tile-val">' +
    m.rackQrScans +
    "</strong></article>" +
    '<article class="ov-tile"><span class="ov-tile-lab">Median first reply</span><strong class="ov-tile-val">' +
    esc(replyLabel) +
    "</strong></article>" +
    '<article class="ov-tile"><span class="ov-tile-lab">Warm follow-ups done</span><strong class="ov-tile-val">' +
    m.warmFollowupsDone +
    "</strong></article>" +
    '<article class="ov-tile"><span class="ov-tile-lab">Newsletter opt-ins</span><strong class="ov-tile-val">' +
    m.newsletterOptIns +
    "</strong></article>" +
    '<article class="ov-tile ov-tile-accent"><span class="ov-tile-lab">Owner items waiting</span><strong class="ov-tile-val">' +
    m.ownerItemsWaiting +
    "</strong></article>" +
    "</div>" +
    '<div class="ov-charts">' +
    '<article class="ov-chart"><h3>By channel</h3>' +
    barRows(chEntries) +
    "</article>" +
    '<article class="ov-chart"><h3>Auto vs staff</h3>' +
    barRows(handleEntries) +
    "</article>" +
    '<article class="ov-chart"><h3>Surfboard leads</h3>' +
    barRows(leadEntries) +
    "</article>" +
    "</div></section>"
  );
}

function hotBadge(card) {
  const sc = (card && card.scorecard) || {};
  if (!sc.surfboard) return "";
  const text = ((card.last_message && card.last_message.text) || "") + " " + (card.title || "");
  if (!/\b(hot|buy|purchase|interested|budget|hold|visit)\b/i.test(text) && !sc.surfboard) return "";
  // Show Hot when scorecard marks surfboard lead and assignee is Owner
  if (card._assignee === "Owner" || card.owner === "Owner") {
    return '<span class="hot-badge" title="Hot lead">Hot</span>';
  }
  return "";
}

function filterChip(attrs, pressed, inner, n) {
  return (
    '<button type="button" class="fchip" ' +
    attrs +
    ' aria-pressed="' +
    (pressed ? "true" : "false") +
    '">' +
    inner +
    (n != null ? "<b>" + n + "</b>" : "") +
    "</button>"
  );
}

/** One row: Done | All | channel chips … topic dropdown | Owner overview. */
function renderFilterBar(cards) {
  const inView = cardsInStatusView(cards);
  const doneN = cards.filter((c) => c && isDoneStatus(c)).length;
  const live = !ownerOverview;
  let html =
    '<nav class="filterbar' +
    (ownerOverview ? " is-overview" : "") +
    '" id="filterbar" aria-label="Board filters">' +
    filterChip('id="done-toggle" data-done="1" title="Show done cards"', live && doneView, "Done", doneN) +
    '<span class="fsep" aria-hidden="true"></span>' +
    filterChip(
      'data-channel="all" title="All channels"',
      live && channelFilter === "all",
      "All",
      inView.length
    );

  html += Object.keys(CHANNELS)
    .map((key) => {
      const ch = CHANNELS[key];
      return filterChip(
        'data-channel="' + esc(key) + '" style="--ch:' + ch.color + '" title="' + esc(ch.name) + '"',
        live && channelFilter === key,
        '<span class="fico">' + ico(ch.icon, 14) + "</span>" + esc(ch.name),
        inView.filter((c) => c.channel === key).length
      );
    })
    .join("");

  html +=
    '<span class="spacer" aria-hidden="true"></span>' +
    '<select class="fchip fselect' +
    (topicFilter !== "all" ? " is-set" : "") +
    '" id="topic-filter" aria-label="Topic filter">' +
    '<option value="all"' +
    (topicFilter === "all" ? " selected" : "") +
    ">All topics</option>" +
    TOPICS.map(
      (t) =>
        '<option value="' +
        esc(t) +
        '"' +
        (t === topicFilter ? " selected" : "") +
        ">" +
        esc(t) +
        "</option>"
    ).join("") +
    "</select>" +
    '<button type="button" class="fchip owner-overview-toggle" id="owner-overview-toggle" aria-pressed="' +
    (ownerOverview ? "true" : "false") +
    '" title="' +
    (ownerOverview ? "Back to inbox" : "Pilot dashboard from demo data") +
    '">' +
    (ownerOverview ? '<span class="fon" aria-hidden="true"></span>' : "") +
    "Owner overview</button>";

  return html + "</nav>";
}

function renderCard(card) {
  const ch = card.channel || "email";
  const title = card.title || "Untitled";
  const assignee = card._assignee || cardAssignee(card);
  const topic = card._topic || cardTopic(card);
  const preview = (card.last_message && card.last_message.text) || "";
  const on = selectedId && card.id === selectedId;
  const unread = card._unread != null ? card._unread : isUnread(card);
  return (
    '<article class="card' +
    (on ? " is-selected" : "") +
    (unread ? " is-unread" : "") +
    '" style="--c:' +
    channelColor(ch) +
    '" data-id="' +
    esc(card.id || "") +
    '" tabindex="0" role="button"><div class="card-top">' +
    (unread ? '<span class="unread-dot" title="Unread" aria-label="Unread"></span>' : "") +
    originBadge(card) +
    '<div class="chips">' +
    chChip(ch) +
    topicChip(topic) +
    hotBadge(card) +
    '</div></div><p class="ct">' +
    esc(title) +
    (preview ? " — " + esc(preview) : "") +
    '</p><div class="c-origin">from <b>' +
    esc((card.contact && card.contact.name) || "demo contact") +
    '</b><span class="c-assignee" title="Assigned to">' +
    esc(assignee) +
    "</span></div></article>"
  );
}

function renderThread(card) {
  const thread = Array.isArray(card.thread) ? card.thread : [];
  if (!thread.length) {
    return '<p class="detail-empty">No messages on this card yet.</p>';
  }
  return (
    '<ul class="thread" aria-label="Conversation">' +
    thread
      .map((m) => {
        const outgoing = m.direction === "outgoing";
        const who = outgoing ? "KS" : (card.contact && card.contact.name) || "Customer";
        return (
          '<li class="bubble ' +
          (outgoing ? "out" : "in") +
          '"><span class="who">' +
          esc(who) +
          '</span><p>' +
          esc(m.text || "") +
          "</p></li>"
        );
      })
      .join("") +
    "</ul>"
  );
}

function formatTicketWhen(card) {
  const raw = (card && (card.updated_at || card.created_at)) || "";
  if (!raw) return "";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw).slice(0, 10);
  return d.toISOString().slice(0, 10);
}

function renderPreviousTickets(card) {
  const others = previousTicketsFor(card, boardCards);
  if (!others.length) return "";
  const context = previousTicketContext(card, boardCards);
  let html =
    '<div class="prev-tickets" aria-label="Previous tickets"><p class="prev-tickets-h">Previous tickets (' +
    others.length +
    ')</p><ul class="prev-tickets-list">';
  for (const t of others) {
    const ch = (CHANNELS[t.channel] && CHANNELS[t.channel].name) || t.channel || "";
    const st = t.ticket_status || t.status || "";
    const snip = (t.last_message && t.last_message.text) || "";
    html +=
      '<li><button type="button" class="prev-ticket-link" data-id="' +
      esc(t.id || "") +
      '"><span class="prev-ticket-meta">' +
      esc(formatTicketWhen(t)) +
      (ch ? " · " + esc(ch) : "") +
      (st ? " · " + esc(st) : "") +
      "</span>" +
      (snip ? '<span class="prev-ticket-snip">' + esc(snip.slice(0, 120)) + "</span>" : "") +
      "</button></li>";
  }
  html += "</ul>";
  if (context && context.text) {
    const ch =
      (CHANNELS[context.channel] && CHANNELS[context.channel].name) || context.channel || "";
    html +=
      '<p class="prev-context"><span class="prev-context-lab">From a previous ticket</span>' +
      (context.at || ch
        ? " (" +
          esc(context.at ? formatTicketWhen({ updated_at: context.at }) : "") +
          (context.at && ch ? " · " : "") +
          esc(ch) +
          ")"
        : "") +
      ": " +
      esc(context.text.slice(0, 240)) +
      "</p>";
  }
  html += "</div>";
  return html;
}

/** Pure label for reply status UI (exported for unit tests). */
export function replyStatusLabel(st) {
  if (!st || typeof st !== "object") return "";
  if (st.status === "queued" || st.status === "sending") {
    return "Reply " + st.status + "…";
  }
  if (st.status === "unknown") {
    return "Reply may have sent, check Chatwoot";
  }
  if (st.status === "expired") {
    return "Reply expired, not sent.";
  }
  if (st.status === "sent") {
    const ds = st.deliveryStatus != null ? String(st.deliveryStatus) : "";
    if (ds === "failed") {
      return "Delivery failed: " + (st.deliveryError || st.error || "unknown error");
    }
    if (ds === "unknown-stale") {
      return "Delivery status unknown.";
    }
    if (ds === "delivered") return "Delivered.";
    if (ds === "read") return "Read.";
    return "Sent to Chatwoot.";
  }
  if (st.status === "failed" || st.status === "failed_rejected") {
    return "Send failed: " + (st.error || "unknown error");
  }
  return "";
}

function renderReplyStatus(card) {
  const st = replyStatusByTicket[card.id];
  const label = replyStatusLabel(st);
  if (!label) return "";
  if (st.status === "queued" || st.status === "sending") {
    return '<p class="reply-status is-pending" role="status">' + esc(label) + "</p>";
  }
  if (st.status === "unknown" || st.status === "expired") {
    return '<p class="reply-status is-bad" role="status">' + esc(label) + "</p>";
  }
  if (st.status === "sent") {
    const ds = st.deliveryStatus != null ? String(st.deliveryStatus) : "";
    if (ds === "failed" || ds === "unknown-stale") {
      return '<p class="reply-status is-bad" role="alert">' + esc(label) + "</p>";
    }
    return '<p class="reply-status is-ok" role="status">' + esc(label) + "</p>";
  }
  if (st.status === "failed" || st.status === "failed_rejected") {
    return '<p class="reply-status is-bad" role="alert">' + esc(label) + "</p>";
  }
  return "";
}

function renderAssigneeTopicControls(card) {
  const assignee = cardAssignee(card);
  const topic = cardTopic(card);
  return (
    '<div class="detail-controls">' +
    '<label class="ctrl-lab">Assignee <select id="detail-assignee" data-id="' +
    esc(card.id || "") +
    '">' +
    ASSIGNEES.map(
      (a) =>
        '<option value="' +
        esc(a) +
        '"' +
        (a === assignee ? " selected" : "") +
        ">" +
        esc(a) +
        "</option>"
    ).join("") +
    "</select></label>" +
    '<label class="ctrl-lab">Topic <select id="detail-topic" data-id="' +
    esc(card.id || "") +
    '">' +
    TOPICS.map(
      (t) =>
        '<option value="' +
        esc(t) +
        '"' +
        (t === topic ? " selected" : "") +
        ">" +
        esc(t) +
        "</option>"
    ).join("") +
    "</select></label></div>"
  );
}

function renderDetail(card) {
  if (!card) {
    return (
      '<aside class="card-detail is-empty" id="card-detail" aria-label="Card detail">' +
      "<p>Select a card to read the thread and send a reply.</p></aside>"
    );
  }
  const live = card.origin === "live";
  const suggested = suggestedReplyForCard(card);
  const blocking = hasBlockingReply(replyStatusByTicket[card.id]);
  const sendDisabled = !live || blocking ? " disabled" : "";
  let sendTitle = "Send is only available on LIVE tickets";
  if (live && blocking) {
    sendTitle = "A reply is already queued, sending, or may have sent";
  } else if (live) {
    sendTitle = "Queue reply to Chatwoot";
  }
  return (
    '<aside class="card-detail" id="card-detail" aria-label="Card detail" data-ticket-id="' +
    esc(card.id || "") +
    '"><div class="detail-head"><div class="detail-title">' +
    originBadge(card) +
    "<h2>" +
    esc(card.title || "Untitled") +
    '</h2></div><button type="button" class="btn detail-close" id="detail-close">Close</button></div>' +
    '<p class="detail-meta">from <b>' +
    esc((card.contact && card.contact.name) || "contact") +
    "</b> · " +
    esc((CHANNELS[card.channel] && CHANNELS[card.channel].name) || card.channel || "") +
    "</p>" +
    renderAssigneeTopicControls(card) +
    renderPreviousTickets(card) +
    renderThread(card) +
    '<label class="reply-label" for="reply-text">Suggested reply</label>' +
    '<textarea id="reply-text" class="reply-text" rows="6" maxlength="1000">' +
    esc(suggested) +
    "</textarea>" +
    '<div class="reply-actions"><button type="button" class="btn primary" id="reply-send"' +
    sendDisabled +
    ' title="' +
    esc(sendTitle) +
    '">Send</button>' +
    (live ? "" : '<span class="reply-hint">DEMO cards cannot send</span>') +
    "</div>" +
    renderReplyStatus(card) +
    "</aside>"
  );
}

function renderColumns(cards) {
  return (
    '<main class="board board-cols" id="bd-board" aria-label="Conversation cards">' +
    BOARD_COLUMNS.map((col) => {
      const list = cards.filter((c) => c._col === col.id);
      return (
        '<section class="col" data-col="' +
        col.id +
        '" aria-label="' +
        col.label +
        '"><header class="col-head"><h2>' +
        col.label +
        '</h2><span class="col-n">' +
        list.length +
        '</span></header><div class="col-body">' +
        (list.length ? list.map(renderCard).join("") : '<p class="bd-empty">No cards</p>') +
        "</div></section>"
      );
    }).join("") +
    "</main>"
  );
}

function renderDoneList(cards) {
  return (
    '<main class="board board-done" id="bd-board" aria-label="Done cards">' +
    '<section class="col" data-col="done" aria-label="Done"><header class="col-head"><h2>Done</h2><span class="col-n">' +
    cards.length +
    '</span></header><div class="col-body card-grid">' +
    (cards.length ? cards.map(renderCard).join("") : '<p class="bd-empty">No done cards match these filters</p>') +
    "</div></section></main>"
  );
}

function selectedCard() {
  if (!selectedId) return null;
  return boardCards.find((c) => c && c.id === selectedId) || null;
}

function repaint() {
  paintBoard({ columns: DEFAULT_COLUMNS, cards: boardCards });
}

function bindFilters(root) {
  root.querySelectorAll("button[data-channel]").forEach((btn) => {
    btn.addEventListener("click", () => {
      channelFilter = btn.getAttribute("data-channel") || "all";
      ownerOverview = false;
      repaint();
    });
  });

  const doneBtn = document.getElementById("done-toggle");
  if (doneBtn) {
    doneBtn.addEventListener("click", () => {
      // From the overview, Done opens the done list; otherwise it toggles.
      doneView = ownerOverview ? true : !doneView;
      ownerOverview = false;
      selectedId = null;
      repaint();
    });
  }

  const topicSel = document.getElementById("topic-filter");
  if (topicSel) {
    topicSel.addEventListener("change", () => {
      const val = topicSel.value;
      topicFilter = TOPICS.includes(val) ? val : "all";
      ownerOverview = false;
      repaint();
    });
  }

  const overviewBtn = document.getElementById("owner-overview-toggle");
  if (overviewBtn) {
    overviewBtn.addEventListener("click", () => {
      ownerOverview = !ownerOverview;
      selectedId = null;
      repaint();
    });
  }

  const backBtn = document.getElementById("overview-back");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      ownerOverview = false;
      repaint();
    });
  }
}

function bindCardDetail(root) {
  root.querySelectorAll("article.card[data-id]").forEach((el) => {
    el.addEventListener("click", () => {
      selectedId = el.getAttribute("data-id");
      markOpened(selectedId);
      repaint();
    });
  });

  root.querySelectorAll("button.prev-ticket-link[data-id]").forEach((el) => {
    el.addEventListener("click", (ev) => {
      if (ev && typeof ev.stopPropagation === "function") ev.stopPropagation();
      const id = el.getAttribute("data-id");
      if (!id) return;
      selectedId = id;
      markOpened(id);
      repaint();
    });
  });

  const closeBtn = document.getElementById("detail-close");
  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      selectedId = null;
      repaint();
    });
  }

  const asg = document.getElementById("detail-assignee");
  if (asg) {
    asg.addEventListener("change", () => {
      const id = asg.getAttribute("data-id");
      const val = asg.value;
      if (!id || (val !== "Desk" && val !== "Owner")) return;
      uiState.assignee[id] = val;
      saveUiState();
      repaint();
    });
  }
  const top = document.getElementById("detail-topic");
  if (top) {
    top.addEventListener("change", () => {
      const id = top.getAttribute("data-id");
      const val = top.value;
      if (!id || !TOPICS.includes(val)) return;
      uiState.topic[id] = val;
      saveUiState();
      repaint();
    });
  }

  const sendBtn = document.getElementById("reply-send");
  if (sendBtn && sendHandler) {
    sendBtn.addEventListener("click", async () => {
      const card = selectedCard();
      if (!canQueueLiveReply(card, replyStatusByTicket[card && card.id])) return;
      const ta = document.getElementById("reply-text");
      const text = ta ? String(ta.value || "").trim() : "";
      if (!text || text.length > 1000 || text !== text.trim()) return;
      sendBtn.disabled = true;
      try {
        await sendHandler({ card, text });
      } finally {
        const blocked = hasBlockingReply(replyStatusByTicket[card.id]);
        sendBtn.disabled = card.origin !== "live" || blocked;
      }
    });
  }
}

export function setSendHandler(fn) {
  sendHandler = typeof fn === "function" ? fn : null;
}

export function applySendDisabledFromStatuses(sendBtn, card, statusMap) {
  if (!sendBtn) return false;
  if (!card) {
    sendBtn.disabled = true;
    return true;
  }
  const blocking = hasBlockingReply(statusMap && statusMap[card.id]);
  const disabled = card.origin !== "live" || blocking;
  sendBtn.disabled = disabled;
  return disabled;
}

export function setReplyStatuses(map) {
  replyStatusByTicket = map && typeof map === "object" ? map : {};
  const card = selectedCard();
  applySendDisabledFromStatuses(
    document.getElementById("reply-send"),
    card,
    replyStatusByTicket
  );
  const statusEl = document.querySelector("#card-detail .reply-status");
  const html = card ? renderReplyStatus(card) : "";
  if (statusEl) {
    if (html) {
      statusEl.outerHTML = html;
    } else {
      statusEl.remove();
    }
  } else if (html) {
    const detail = document.getElementById("card-detail");
    if (detail) detail.insertAdjacentHTML("beforeend", html);
  }
}

function captureRenderedDraft() {
  const detail = document.getElementById("card-detail");
  const renderedId = detail && detail.getAttribute("data-ticket-id");
  if (!renderedId) return;
  const prevTa = document.getElementById("reply-text");
  if (!prevTa) return;
  draftByTicketId[renderedId] = prevTa.value;
}

function restoreDraftForSelected() {
  if (!selectedId || !Object.prototype.hasOwnProperty.call(draftByTicketId, selectedId)) {
    return;
  }
  const ta = document.getElementById("reply-text");
  if (ta) ta.value = draftByTicketId[selectedId];
}

export function paintBoard(board) {
  const root = document.getElementById("board-root");
  if (!root) return;
  const cards = (board && board.cards) || [];
  captureRenderedDraft();
  boardCards = cards;
  window.__ksLastCols = DEFAULT_COLUMNS;
  if (selectedId && !cards.some((c) => c && c.id === selectedId)) {
    selectedId = null;
  }
  let bodyHtml;
  if (ownerOverview) {
    bodyHtml = renderOwnerOverview(cards);
  } else {
    const visible = filteredCards();
    bodyHtml =
      '<div class="board-with-detail">' +
      (doneView ? renderDoneList(visible) : renderColumns(visible)) +
      renderDetail(selectedCard()) +
      "</div>";
  }
  root.innerHTML =
    '<div id="bd-err"></div>' +
    renderFilterBar(cards) +
    bodyHtml +
    '<footer class="site-foot"><span class="foot-brand">KS Boardriders · Shop inbox demo</span>' +
    '<span class="foot-note">Sample conversations for demonstration · Powered by Chatwoot</span></footer>';
  restoreDraftForSelected();
  bindFilters(root);
  if (!ownerOverview) bindCardDetail(root);
  if (typeof window !== "undefined") {
    window.__ksBoardState = {
      ownerOverview,
      doneView,
      activeView: doneView ? "done" : "open",
      channelFilter,
      topicFilter,
      selectedId,
    };
  }
}

export function failBoard(msg) {
  const root = document.getElementById("board-root");
  if (!root) return;
  root.innerHTML =
    '<p class="bd-err" role="alert" id="bd-err">' +
    esc(msg) +
    "</p>";
}

export { DEFAULT_COLUMNS, hasBlockingReply, BOARD_COLUMNS, ASSIGNEE_DIRECTORY };
