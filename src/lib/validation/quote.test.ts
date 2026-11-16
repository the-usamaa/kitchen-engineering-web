import { describe, expect, it } from "vitest";

import { normalizeFeatures, specificationsSchema } from "./catalogue";
import { isPakistaniMobile, quoteRequestSchema } from "./quote";

describe("isPakistaniMobile", () => {
  it("accepts local and international forms", () => {
    expect(isPakistaniMobile("0300 1234567")).toBe(true);
    expect(isPakistaniMobile("+92 300-1234567")).toBe(true);
    expect(isPakistaniMobile("00923001234567")).toBe(true);
  });
  it("rejects landlines and short numbers", () => {
    expect(isPakistaniMobile("021 1234567")).toBe(false);
    expect(isPakistaniMobile("0300 12345")).toBe(false);
  });
});

describe("quoteRequestSchema", () => {
  const base = { productId: 1, need: "product", name: "Ali Khan", phone: "03001234567" };
  it("accepts the minimum and defaults optional text", () => {
    const parsed = quoteRequestSchema.parse(base);
    expect(parsed.city).toBe("");
    expect(parsed.message).toBe("");
  });
  it("rejects an unknown need and a bad phone", () => {
    expect(quoteRequestSchema.safeParse({ ...base, need: "install" }).success).toBe(false);
    expect(quoteRequestSchema.safeParse({ ...base, phone: "12345" }).success).toBe(false);
  });
});

describe("product template fields", () => {
  it("turns legacy string features into tiles", () => {
    expect(
      normalizeFeatures(["Two groups", { title: "Dosing", text: "Same cup", imageId: 4 }]),
    ).toEqual([
      { title: "Two groups", text: "", imageId: null },
      { title: "Dosing", text: "Same cup", imageId: 4 },
    ]);
  });
  it("allows at most three hero highlights", () => {
    const row = (label: string) => ({ label, value: "1", highlight: true });
    expect(specificationsSchema.safeParse(["a", "b", "c"].map(row)).success).toBe(true);
    expect(specificationsSchema.safeParse(["a", "b", "c", "d"].map(row)).success).toBe(false);
  });
});
