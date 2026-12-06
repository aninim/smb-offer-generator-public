/* Pure helpers: previous tickets for the same contactKey (client-side grouping). */

function ticketTimeMs(card) {
  if (!card || typeof card !== "object") return 0;
  const raw = card.updated_at || card.created_at || 0;
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  const parsed = Date.parse(String(raw));
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Other tickets sharing this card's contactKey, newest first.
 * Excludes self; ignores missing/different keys.
 */
export function previousTicketsFor(card, allCards) {
  const key = card && card.contactKey != null ? String(card.contactKey).trim() : "";
  if (!key) return [];
  const selfId = card && card.id != null ? String(card.id) : "";
  return (allCards || [])
    .filter((c) => {
      if (!c || typeof c !== "object") return false;
      if (selfId && String(c.id) === selfId) return false;
      return c.contactKey != null && String(c.contactKey).trim() === key;
    })
    .slice()
    .sort((a, b) => ticketTimeMs(b) - ticketTimeMs(a));
}

/**
 * Most recent other ticket's last message for "resolved then reopened" context.
 */
export function previousTicketContext(card, allCards) {
  const prev = previousTicketsFor(card, allCards)[0];
  if (!prev) return null;
  const text =
    (prev.last_message && prev.last_message.text) ||
    (Array.isArray(prev.thread) &&
      prev.thread.length &&
      prev.thread[prev.thread.length - 1] &&
      prev.thread[prev.thread.length - 1].text) ||
    "";
  return {
    ticketId: prev.id,
    text: String(text || "").trim(),
    channel: prev.channel || "",
    status: prev.ticket_status || prev.status || "",
    at: prev.updated_at || prev.created_at || null,
  };
}
