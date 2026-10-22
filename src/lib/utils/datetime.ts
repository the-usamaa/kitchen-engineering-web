/**
 * The business runs on Pakistan Standard Time (UTC+5, no daylight saving), so
 * `<input type="datetime-local">` values are read and written as PKT.
 */
const PKT_OFFSET_MS = 5 * 60 * 60 * 1000;

/** "2026-11-01T09:30" (PKT) → Date, or null if malformed. */
export function pktInputToDate(value: string | null | undefined): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(`${value}:00+05:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Date → "YYYY-MM-DDTHH:mm" in PKT, for datetime-local inputs. */
export function dateToPktInput(date: Date | null | undefined): string | null {
  if (!date) return null;
  return new Date(date.getTime() + PKT_OFFSET_MS).toISOString().slice(0, 16);
}
