/** "YYYY-MM-DD" (Pakistan date) filter inputs → a half-open UTC range [from, to). */
export function parseDateRange(from?: string, to?: string): { from?: Date; to?: Date } {
  const day = (value: string | undefined) => {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
    const date = new Date(`${value}T00:00:00+05:00`);
    // "2026-13-45" matches the pattern but is no date; such a filter is ignored.
    return Number.isNaN(date.getTime()) ? undefined : date;
  };
  const start = day(from);
  const end = day(to);
  // "to" is inclusive in the UI, so the range ends at the start of the next day.
  return { from: start, to: end ? new Date(end.getTime() + 24 * 60 * 60 * 1000) : undefined };
}
