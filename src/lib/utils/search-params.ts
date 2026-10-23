/** Largest page number accepted from a URL; far past any real list, small enough for OFFSET. */
const MAX_PAGE = 10_000;

/** `?page=` → a whole page number from 1, ignoring junk like "2.5", "-1" or "1e30". */
export function pageParam(value: string | undefined): number {
  const page = /^\d{1,9}$/.test(value ?? "") ? Number(value) : 1;
  return Math.min(Math.max(page, 1), MAX_PAGE);
}
