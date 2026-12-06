/* Pure helper: whether a reply status blocks another Send for the same ticket. */

export function isBlockingStatus(status) {
  const st = status != null ? String(status) : "";
  return st === "queued" || st === "sending" || st === "unknown";
}

export function hasBlockingReply(replyStatus) {
  if (!replyStatus || typeof replyStatus !== "object") return false;
  if (replyStatus.anyBlocking === true) return true;
  return isBlockingStatus(replyStatus.status);
}

/**
 * Fold reply docs (newest-first) into per-ticket status for the UI.
 * Newest status is kept for display; any older blocking status still blocks Send.
 */
export function foldRepliesByTicket(replies) {
  const byTicket = {};
  for (const r of replies || []) {
    if (!r || typeof r !== "object") continue;
    const tid = r.ticketId;
    if (!tid) continue;
    const entry = {
      status: r.status,
      error: r.error || "",
      id: r.id,
      deliveryStatus: r.deliveryStatus || "",
      deliveryError: r.deliveryError || "",
    };
    if (!byTicket[tid]) {
      byTicket[tid] = {
        ...entry,
        anyBlocking: isBlockingStatus(entry.status),
      };
    } else if (isBlockingStatus(entry.status)) {
      byTicket[tid].anyBlocking = true;
    }
  }
  return byTicket;
}

/** Click-handler guard: live ticket and no blocking reply. */
export function canQueueLiveReply(card, replyStatus) {
  if (!card || card.origin !== "live") return false;
  if (hasBlockingReply(replyStatus)) return false;
  return true;
}
