/**
 * Locomotive numbers are 3 to 8 digits. Typing some digits finds every number that STARTS with them, at any length:
 * "304" -> 304, 3040-3049, 30400-30499 ... up to 8 digits. Returned as a PostgREST `or` filter, or null if not a number search.
 */
export function numberPrefixFilter(digits: string | undefined): string | null {
  if (!digits || !/^\d{1,8}$/.test(digits)) return null;
  const L = digits.length, d = Number(digits), parts: string[] = [];
  for (let T = Math.max(L, 3); T <= 8; T++) { const p = 10 ** (T - L), lo = d * p; parts.push(`and(number.gte.${lo},number.lt.${lo + p})`); }
  return parts.join(",");
}
