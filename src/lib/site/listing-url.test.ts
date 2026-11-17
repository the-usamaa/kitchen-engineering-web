import { describe, expect, it } from "vitest";

import { listingHref, queryParam, sortParam } from "./listing-url";

describe("listing URLs", () => {
  it("keeps only non-default state", () => {
    expect(listingHref("/products")).toBe("/products");
    expect(listingHref("/products", { sort: "featured", page: 1 })).toBe("/products");
    expect(listingHref("/products", { sort: "price-asc", page: 3 })).toBe(
      "/products?sort=price-asc&page=3",
    );
    expect(listingHref("/search", { q: "deck oven", category: "ovens" })).toBe(
      "/search?q=deck+oven&category=ovens",
    );
  });

  it("falls back to the default sort for junk", () => {
    expect(sortParam("az")).toBe("az");
    expect(sortParam("drop table")).toBe("featured");
    expect(sortParam(undefined)).toBe("featured");
    expect(sortParam(["price-desc", "az"])).toBe("price-desc");
  });

  it("trims and caps the search text", () => {
    expect(queryParam("  espresso   machine ")).toBe("espresso machine");
    expect(queryParam("x".repeat(500))).toHaveLength(80);
    expect(queryParam(undefined)).toBe("");
  });
});
