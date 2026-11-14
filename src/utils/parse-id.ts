/**
 * Parses a route param into a positive integer id.
 * Returns `null` for anything that isn't a plain positive integer
 * (e.g. "", "abc", "1.5", "-1", "1e3", " 1 ").
 */
export function parseId(raw: string | undefined): number | null {
  if (raw === undefined || !/^\d+$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
