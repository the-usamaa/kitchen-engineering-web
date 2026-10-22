import { describe, expect, it } from "vitest";

import { formatPriceRange } from "./price";

describe("formatPriceRange", () => {
  it.each([
    [850_000, 1_400_000, "PKR 850,000 – 1,400,000"],
    [45_000, null, "PKR 45,000"],
    [45_000, 45_000, "PKR 45,000"],
    [null, 10, null],
  ])("%s–%s → %s", (min, max, expected) => {
    expect(formatPriceRange(min, max)).toBe(expected);
  });
});
