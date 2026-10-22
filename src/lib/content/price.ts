const number = new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 });

/** "PKR 850,000 – 1,400,000", "PKR 45,000" (single price), or null when unset. */
export function formatPriceRange(
  min: number | null | undefined,
  max: number | null | undefined,
  currency = "PKR",
): string | null {
  if (min == null) return null;
  if (max == null || max === min) return `${currency} ${number.format(min)}`;
  return `${currency} ${number.format(min)} – ${number.format(max)}`;
}
