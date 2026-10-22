import { describe, expect, it } from "vitest";

import {
  normalizeTitle,
  resolveDescription,
  resolveTitle,
  seoWarnings,
  truncate,
} from "./fallbacks";

describe("resolveTitle", () => {
  it("uses the override verbatim", () => {
    expect(resolveTitle({ seoTitle: "Custom", title: "About", template: "%s | KE" })).toBe(
      "Custom",
    );
  });
  it("applies the template otherwise", () => {
    expect(resolveTitle({ seoTitle: " ", title: "About", template: "%s | KE" })).toBe("About | KE");
  });
});

describe("descriptions", () => {
  it("falls back in order and truncates on a word boundary", () => {
    const long = "word ".repeat(60);
    const out = resolveDescription(null, "", long);
    expect(out.length).toBeLessThanOrEqual(155);
    expect(out.endsWith("…")).toBe(true);
    expect(out).not.toMatch(/wor…$/);
  });
  it("leaves short text alone", () => {
    expect(truncate("  Short   text ", 155)).toBe("Short text");
  });
});

describe("seoWarnings", () => {
  const base = {
    resolvedTitle: "About | Kitchen Engineering",
    seoDescription: "x".repeat(130),
    slug: "about",
    takenTitles: [] as string[],
    hasOgImage: true,
    robotsIndex: true,
  };

  it("is quiet for a well-formed page", () => {
    expect(seoWarnings(base)).toEqual([]);
  });

  it("flags missing description, long title, duplicates, long slug", () => {
    const messages = seoWarnings({
      ...base,
      seoDescription: "",
      resolvedTitle: "A".repeat(70),
      takenTitles: [normalizeTitle("A".repeat(70))],
      slug: "s".repeat(80),
    }).map((w) => w.message);
    expect(messages.join(" ")).toMatch(/No meta description/);
    expect(messages.join(" ")).toMatch(/cuts off/);
    expect(messages.join(" ")).toMatch(/already uses this title/);
    expect(messages.join(" ")).toMatch(/over 75/);
  });
});
