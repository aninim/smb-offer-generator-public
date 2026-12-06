/* Reply text validation aligned with firestore.rules:
 * non-empty, already trimmed (incl. U+0085 NEL, which JS trim skips), max 1000.
 * Internal newlines (template sign-off) are allowed.
 */

/** Trim JS whitespace plus U+0085 at ends; loop until stable. */
function trimReplyEdges(s) {
  let out = s;
  for (;;) {
    const next = out.trim().replace(/^\u0085+|\u0085+$/g, "");
    if (next === out) return out;
    out = next;
  }
}

export function normalizeReplyText(text) {
  const body = String(text == null ? "" : text);
  if (body.length < 1 || body.length > 1000) {
    return { ok: false, text: body };
  }
  // Identical to rules: reject whitespace-only and leading/trailing pad (incl. NEL).
  if (body !== trimReplyEdges(body)) {
    return { ok: false, text: body };
  }
  return { ok: true, text: body };
}
