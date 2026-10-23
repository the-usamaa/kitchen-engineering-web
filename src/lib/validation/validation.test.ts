import { describe, expect, it } from "vitest";

import { CODED_PAGE_KEYS } from "@/config/constants";
import { pageFieldSchemas } from "@/config/page-fields";
import { seedCodedPages } from "@/db/seed-data/pages";
import { seedSettings } from "@/db/seed-data/settings";
import { sectionBlockSchema } from "./blocks";
import { productCtaSchema, productPricingSchema } from "./catalogue";
import { linkUrlSchema, parseSchemaOverride, seoSchema, slugSchema } from "./common";
import { SETTINGS_KEYS, settingsSchemas } from "./settings";

describe("slugSchema", () => {
  it.each(["deck-ovens", "a", "two-group-espresso-machine-2"])("accepts %s", (slug) => {
    expect(slugSchema.safeParse(slug).success).toBe(true);
  });

  it.each(["Deck-Ovens", "deck--ovens", "-deck", "deck_ovens", "", "a".repeat(76)])(
    "rejects %j",
    (slug) => {
      expect(slugSchema.safeParse(slug).success).toBe(false);
    },
  );
});

describe("linkUrlSchema", () => {
  it.each(["/products", "https://example.com", "mailto:a@b.co", "tel:+922100000000"])(
    "accepts %s",
    (url) => expect(linkUrlSchema.safeParse(url).success).toBe(true),
  );

  it.each(["javascript:alert(1)", "//evil.example", "data:text/html,x", "products"])(
    "rejects %s",
    (url) => expect(linkUrlSchema.safeParse(url).success).toBe(false),
  );
});

describe("productPricingSchema", () => {
  it("allows on-request pricing without numbers", () => {
    expect(productPricingSchema.safeParse({ priceDisplay: "on_request" }).success).toBe(true);
  });

  it("requires a minimum when showing a range", () => {
    const result = productPricingSchema.safeParse({ priceDisplay: "range" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["priceMin"]);
  });

  it("rejects a maximum below the minimum", () => {
    const result = productPricingSchema.safeParse({
      priceDisplay: "range",
      priceMin: 100_000,
      priceMax: 50_000,
    });
    expect(result.error?.issues[0]?.path).toEqual(["priceMax"]);
  });

  it("defaults currency to PKR", () => {
    expect(productPricingSchema.parse({ priceDisplay: "range", priceMin: 1 }).currency).toBe("PKR");
  });
});

describe("productCtaSchema", () => {
  it("requires a URL for buy links", () => {
    expect(productCtaSchema.safeParse({ ctaMode: "buy_link" }).success).toBe(false);
    expect(
      productCtaSchema.safeParse({ ctaMode: "buy_link", externalUrl: "https://shop.example" })
        .success,
    ).toBe(true);
  });
});

describe("sectionBlockSchema", () => {
  it("rejects unknown block types", () => {
    expect(sectionBlockSchema.safeParse({ id: "x", type: "carousel" }).success).toBe(false);
  });

  it("rejects unsafe CTA links inside blocks", () => {
    const block = {
      id: "cta",
      type: "cta_banner",
      cta: { label: "Go", url: "javascript:alert(1)" },
    };
    expect(sectionBlockSchema.safeParse(block).success).toBe(false);
  });
});

describe("coded page field config", () => {
  it.each(CODED_PAGE_KEYS)("seed fields for %s validate", (key) => {
    expect(pageFieldSchemas[key].safeParse(seedCodedPages[key].fields).success).toBe(true);
  });
});

describe("settings", () => {
  it.each(SETTINGS_KEYS)("seed value for %s validates", (key) => {
    expect(settingsSchemas[key].safeParse(seedSettings[key]).success).toBe(true);
  });

  it("requires %s in the title template", () => {
    const general = { ...seedSettings.general, titleTemplate: "Kitchen Engineering" };
    expect(settingsSchemas.general.safeParse(general).success).toBe(false);
  });
});

describe("schema_override", () => {
  it("accepts a JSON object or nothing, and rejects anything else", () => {
    const parse = (schemaOverride: string | null) =>
      seoSchema.safeParse({ robotsIndex: true, robotsFollow: true, schemaOverride }).success;
    expect(parse(null)).toBe(true);
    expect(parse("")).toBe(true);
    expect(parse('{"brand": {"@type": "Brand", "name": "Rational"}}')).toBe(true);
    expect(parse("[1, 2]")).toBe(false);
    expect(parse('"text"')).toBe(false);
    expect(parse("{not json")).toBe(false);
  });

  it("is stored as an object, or null when empty", () => {
    expect(parseSchemaOverride(' {"a": 1} ')).toEqual({ a: 1 });
    expect(parseSchemaOverride("  ")).toBeNull();
    expect(parseSchemaOverride(null)).toBeNull();
  });
});
