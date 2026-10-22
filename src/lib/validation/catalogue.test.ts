import { describe, expect, it } from "vitest";

import { emptyValueOf } from "@/lib/forms/introspect";
import { productContentSchema, productPublishProblems, type ProductContent } from "./catalogue";

const base = {
  ...(emptyValueOf(productContentSchema) as ProductContent),
  categoryId: 1,
  priceDisplay: "on_request" as const,
  availability: "in_stock" as const,
  ctaMode: "enquiry_and_whatsapp" as const,
  sortOrder: 0,
};

const issuePaths = (value: unknown) =>
  productContentSchema.safeParse(value).error?.issues.map((i) => i.path.join(".")) ?? [];

describe("productContentSchema", () => {
  it("accepts a minimal on-request product", () => {
    expect(issuePaths(base)).toEqual([]);
  });

  it("requires a minimum when showing a range, and max ≥ min", () => {
    expect(issuePaths({ ...base, priceDisplay: "range" })).toContain("priceMin");
    expect(issuePaths({ ...base, priceDisplay: "range", priceMin: 500, priceMax: 100 })).toContain(
      "priceMax",
    );
    expect(issuePaths({ ...base, priceDisplay: "range", priceMin: 500, priceMax: null })).toEqual(
      [],
    );
  });

  it("rejects fractional rupees", () => {
    expect(issuePaths({ ...base, priceDisplay: "range", priceMin: 10.5 })).toContain("priceMin");
  });

  it("needs a URL for a buy link, and only http(s)", () => {
    expect(issuePaths({ ...base, ctaMode: "buy_link" })).toContain("externalUrl");
    expect(
      issuePaths({ ...base, ctaMode: "buy_link", externalUrl: "javascript:alert(1)" }),
    ).toContain("externalUrl");
    expect(
      issuePaths({ ...base, ctaMode: "buy_link", externalUrl: "https://shop.example/x" }),
    ).toEqual([]);
  });
});

describe("productPublishProblems", () => {
  it("needs an image and a short description", () => {
    expect(Object.keys(productPublishProblems(base)).sort()).toEqual([
      "content.imageIds",
      "content.shortDescription",
    ]);
    expect(
      productPublishProblems({
        ...base,
        imageIds: [4],
        shortDescription: "Two-group espresso machine",
      }),
    ).toEqual({});
  });
});
