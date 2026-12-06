/* Client-side UX mirror of firestore.rules allowlist.
 * Rules are authoritative — this only gates the sign-in UI / early sign-out.
 */

export const ALLOWLISTED_EMAILS = Object.freeze([
  "[email redacted]",
  "[email redacted]",
]);

export function isAllowlistedEmail(email) {
  if (typeof email !== "string") return false;
  const normalized = email.trim().toLowerCase();
  return ALLOWLISTED_EMAILS.some((e) => e.toLowerCase() === normalized);
}
