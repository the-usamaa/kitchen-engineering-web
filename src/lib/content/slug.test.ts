import { describe, expect, it } from "vitest";

import { slugSchema } from "@/lib/validation/common";
import { slugify } from "./slug";

describe("slugify", () => {
  it.each([
    ["Deck Ovens & Toasters – 2026!", "deck-ovens-and-toasters-2026"],
    ["  Privacy   Policy ", "privacy-policy"],
    ["Café Fit-out", "cafe-fit-out"],
    ["---", ""],
  ])("%j → %j", (input, expected) => expect(slugify(input)).toBe(expected));

  it("cuts long titles on a word boundary and stays valid", () => {
    const slug = slugify("commercial kitchen equipment supplier ".repeat(5));
    expect(slug.length).toBeLessThanOrEqual(75);
    expect(slug.endsWith("-")).toBe(false);
    expect(slugSchema.safeParse(slug).success).toBe(true);
  });
});
