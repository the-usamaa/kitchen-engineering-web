import { describe, expect, it } from "vitest";

import { parseDateRange } from "@/lib/utils/date-range";
import { cleanReferrer, leadClickSchema } from "./lead-click";

describe("leadClickSchema", () => {
  it("accepts a site path with optional product and UTM", () => {
    const ok = leadClickSchema.safeParse({
      type: "whatsapp_click",
      path: "/products/coffee/espresso",
      productId: 3,
      utm: { source: "facebook", campaign: "summer" },
    });
    expect(ok.success).toBe(true);
  });

  it.each(["https://evil.example/", "//evil.example", "products", "/a\\b"])(
    "rejects path %s",
    (path) => {
      expect(leadClickSchema.safeParse({ type: "phone_click", path }).success).toBe(false);
    },
  );

  it("rejects unknown event types", () => {
    expect(leadClickSchema.safeParse({ type: "form_submit", path: "/" }).success).toBe(false);
  });
});

describe("cleanReferrer", () => {
  it("drops query strings and fragments", () => {
    expect(cleanReferrer("https://www.google.com/search?q=deck+oven&email=a@b.c#x")).toBe(
      "https://www.google.com/search",
    );
  });
  it.each([undefined, "", "javascript:alert(1)", "not a url"])("returns null for %j", (value) => {
    expect(cleanReferrer(value)).toBeNull();
  });
});

describe("parseDateRange", () => {
  it("treats dates as Pakistan days and makes 'to' inclusive", () => {
    const { from, to } = parseDateRange("2026-10-01", "2026-10-31");
    expect(from?.toISOString()).toBe("2026-09-30T19:00:00.000Z");
    expect(to?.toISOString()).toBe("2026-10-31T19:00:00.000Z");
  });
  it("ignores malformed input", () => {
    expect(parseDateRange("yesterday", "")).toEqual({ from: undefined, to: undefined });
  });
});
