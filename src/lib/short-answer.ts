/** Loose comparison for self-check in practice mode (not for formal grading). */
export function shortAnswerMatches(user: string, expected: string): boolean {
  const u = user.trim().toLowerCase().replace(/\s+/g, " ");
  const e = expected.trim().toLowerCase().replace(/\s+/g, " ");
  if (!u || !e) return false;
  if (u === e) return true;
  const stripPrefix = (s: string) => s.replace(/^[a-d][\).\s]+/i, "").trim();
  const u2 = stripPrefix(u);
  const e2 = stripPrefix(e);
  if (u2 === e2) return true;
  if (e2.includes(u2) && u2.length >= 4) return true;
  if (u2.includes(e2) && e2.length >= 4) return true;
  return false;
}
