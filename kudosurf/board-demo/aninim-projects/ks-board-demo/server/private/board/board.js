/* KS demo board chrome — template layout patterns, KS chip set only. */

(function () {
  "use strict";

  var root = document.getElementById("board-root");
  if (!root) return;

  var ICONS = {
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    whatsapp: '<path d="M4 20l1.3-4.2A8 8 0 1 1 8.4 18.8z"/><path d="M9.5 9c0 3 2.5 5.5 5.5 5.5"/>',
    messenger:
      '<path d="M12 3.5c-4.7 0-8.5 3.4-8.5 7.6 0 2.4 1.2 4.5 3.1 5.9V20l2.9-1.6c.8.2 1.6.3 2.5.3 4.7 0 8.5-3.4 8.5-7.6S16.7 3.5 12 3.5z"/><path d="M8.5 12.5l2.4-2.6 2.4 1.8 2.2-1.8"/>',
    instagram: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><path d="M17 7.01v.01"/>',
    website: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><path d="M7.5 8v.01"/>',
  };

  var CHANNELS = {
    email: { name: "Email", color: "var(--ch-email)", icon: "mail" },
    whatsapp: { name: "WhatsApp", color: "var(--ch-whatsapp)", icon: "whatsapp" },
    messenger: { name: "Messenger", color: "var(--ch-messenger)", icon: "messenger" },
    instagram: { name: "Instagram", color: "var(--ch-instagram)", icon: "instagram" },
    website: { name: "Site chat", color: "var(--ch-website)", icon: "website" },
  };

  var TOPICS = ["Surfboard", "Rental", "Lesson", "Gear", "Other"];
  var TICKET_STATUSES = [
    "New",
    "Qualifying",
    "Warm lead",
    "Handed to staff",
    "Closed won",
    "Closed lost",
  ];
  var OWNERS = ["Unassigned", "Alex (demo)", "Sam (demo)", "Jordan (demo)"];

  var activeCol = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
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
    var ch = CHANNELS[key];
    if (!ch) return '<span class="chip">' + esc(text || key) + "</span>";
    return (
      '<span class="chip" style="--c:' +
      ch.color +
      '"><span class="ci">' +
      ico(ch.icon, 13) +
      "</span>" +
      esc(text || ch.name) +
      "</span>"
    );
  }

  function tintChip(label, color) {
    return (
      '<span class="chip tint" style="--c:' +
      (color || "var(--muted)") +
      '">' +
      esc(label) +
      "</span>"
    );
  }

  function ownerChip(label) {
    return (
      '<span class="chip" style="--c:var(--leaf)"><span class="ci">' +
      ico("user", 12) +
      "</span>" +
      esc(label || "Unassigned") +
      "</span>"
    );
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

  function statusChip(label) {
    var bad = /lost/i.test(label);
    var ok = /won/i.test(label);
    var cls = bad ? " t-bad" : ok ? " t-ok" : "";
    return '<span class="chip' + cls + '">' + esc(label) + "</span>";
  }

  function channelColor(key) {
    return (CHANNELS[key] && CHANNELS[key].color) || "var(--ch-email)";
  }

  function countByChannel(cards, key) {
    return cards.filter(function (c) {
      return c && c.channel === key;
    }).length;
  }

  function renderIntake(cards) {
    return (
      '<nav class="intake" id="intake" aria-label="Intake channels">' +
      Object.keys(CHANNELS)
        .map(function (key) {
          var ch = CHANNELS[key];
          var n = countByChannel(cards, key);
          var disabled = !!ch.disabled;
          var attrs = disabled
            ? ' class="tile is-disabled" aria-disabled="true" title="Website widget deferred"'
            : ' class="tile"';
          return (
            "<div" +
            attrs +
            ' style="--ch:' +
            ch.color +
            '" data-channel="' +
            esc(key) +
            '"><span class="sq">' +
            ico(ch.icon, 15) +
            (n ? '<span class="bdg">' + n + "</span>" : "") +
            '</span><span class="tx"><strong>' +
            esc(ch.name) +
            "</strong><small>" +
            (disabled
              ? '<span class="dot off"></span>deferred'
              : '<span class="dot' + (n ? "" : " off") + '"></span>' + (n ? n + " open" : "idle")) +
            "</small></span></div>"
          );
        })
        .join("") +
      "</nav>"
    );
  }

  function renderLegend() {
    return (
      '<div class="legend" aria-label="Chip set">' +
      '<span class="lab">Channels</span>' +
      Object.keys(CHANNELS)
        .map(function (k) {
          return chChip(k);
        })
        .join("") +
      '<span class="lab">Topics</span>' +
      TOPICS.map(function (t) {
        return topicChip(t);
      }).join("") +
      '<span class="lab">Status</span>' +
      TICKET_STATUSES.map(function (s) {
        return statusChip(s);
      }).join("") +
      '<span class="lab">Owners</span>' +
      OWNERS.map(function (o) {
        return ownerChip(o);
      }).join("") +
      "</div>"
    );
  }

  function renderCard(card) {
    var ch = card.channel || "email";
    var title = card.title || "Untitled";
    var owner = (card.owner && card.owner.name) || card.owner || "Unassigned";
    var topic = card.topic || (card.scorecard && card.scorecard.surfboard && "Surfboard") || null;
    var ticketStatus = card.ticket_status || card.ticketStatus || "New";
    var preview = (card.last_message && card.last_message.text) || "";
    return (
      '<article class="card" style="--c:' +
      channelColor(ch) +
      '" data-id="' +
      esc(card.id || "") +
      '"><div class="chips">' +
      chChip(ch) +
      (topic ? topicChip(topic) : "") +
      statusChip(ticketStatus) +
      ownerChip(typeof owner === "string" ? owner : "Unassigned") +
      '</div><p class="ct">' +
      esc(title) +
      (preview ? " — " + esc(preview) : "") +
      '</p><div class="c-origin">from <b>' +
      esc((card.contact && card.contact.name) || "demo contact") +
      "</b></div></article>"
    );
  }

  function renderStages(cols, cards) {
    return (
      '<nav class="stagetabs" id="stagetabs" role="tablist" aria-label="Stages">' +
      cols
        .map(function (col, i) {
          var id = col.id || col;
          var label = col.label || id;
          var count = cards.filter(function (c) {
            return c && (c.status === id || c.column === id);
          }).length;
          var on = activeCol === id || (activeCol == null && i === 0);
          return (
            '<button type="button" role="tab" data-col="' +
            esc(id) +
            '" aria-selected="' +
            (on ? "true" : "false") +
            '">' +
            esc(label) +
            "<b>" +
            count +
            "</b></button>"
          );
        })
        .join("") +
      "</nav>"
    );
  }

  function renderBoard(cols, cards) {
    return (
      '<main class="board" id="bd-board" aria-label="Board columns">' +
      cols
        .map(function (col, i) {
          var id = col.id || col;
          var label = col.label || id;
          var colCards = cards.filter(function (c) {
            return c && (c.status === id || c.column === id);
          });
          var on = activeCol === id || (activeCol == null && i === 0);
          return (
            '<section class="col' +
            (on ? " on" : "") +
            '" data-col="' +
            esc(id) +
            '"><div class="col-h"><span>' +
            esc(label) +
            '</span><span class="cnt">' +
            colCards.length +
            '</span></div><div class="col-b">' +
            (colCards.length
              ? colCards.map(renderCard).join("")
              : '<p class="bd-empty">No cards yet</p>') +
            "</div></section>"
          );
        })
        .join("") +
      "</main>"
    );
  }

  function bindStages() {
    var tabs = document.getElementById("stagetabs");
    if (!tabs) return;
    tabs.addEventListener("click", function (ev) {
      var btn = ev.target.closest("button[data-col]");
      if (!btn) return;
      activeCol = btn.getAttribute("data-col");
      tabs.querySelectorAll("button").forEach(function (b) {
        b.setAttribute("aria-selected", b === btn ? "true" : "false");
      });
      document.querySelectorAll(".board .col").forEach(function (col) {
        col.classList.toggle("on", col.getAttribute("data-col") === activeCol);
      });
    });
  }

  function paint(board) {
    var cols = board.columns || [];
    var cards = board.cards || [];
    var stLabel = cards.length ? cards.length + " cards" : "empty · demo shell";
    root.innerHTML =
      '<div class="titlebar"><h1>Board</h1><span class="meta" id="bd-st">' +
      esc(stLabel) +
      '</span><span class="spacer"></span></div>' +
      '<div id="bd-err"></div>' +
      renderIntake(cards) +
      renderStages(cols, cards) +
      renderBoard(cols, cards) +
      renderLegend() +
      '<p class="foot">Kudo Surf demo board · replies stay in Chatwoot</p>';
    bindStages();
  }

  function fail(msg) {
    root.innerHTML =
      '<div class="titlebar"><h1>Board</h1><span class="meta" id="bd-st">error</span></div>' +
      '<p class="bd-err" role="alert" id="bd-err">' +
      esc(msg) +
      "</p>";
  }

  fetch("/api/board", { credentials: "same-origin", headers: { Accept: "application/json" } })
    .then(function (res) {
      if (!res.ok) throw new Error("GET /api/board → " + res.status);
      return res.json();
    })
    .then(paint)
    .catch(function (err) {
      fail(err.message || String(err));
    });
})();
