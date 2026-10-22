import { describe, expect, it } from "vitest";

import { pageFieldSchemas } from "@/config/page-fields";
import { sanitizeRichTextFields } from "@/lib/content/sanitize";
import { genericPageEditSchema } from "@/lib/validation/pages";
import { dateToPktInput, pktInputToDate } from "@/lib/utils/datetime";
import { collectMediaIds } from "./collect";

describe("collectMediaIds", () => {
  it("finds image ids at any depth", () => {
    const ids = collectMediaIds(pageFieldSchemas.b2b, {
      heroImageId: 3,
      services: [
        { title: "a", text: "", imageId: 7 },
        { title: "b", text: "", imageId: null },
      ],
      sectors: ["Hotels"],
    });
    expect([...ids].sort()).toEqual([3, 7]);
  });
});

describe("blocks", () => {
  const sections = [
    { id: "a", type: "gallery", heading: "", imageIds: [11, 12] },
    {
      id: "b",
      type: "image_text",
      heading: "",
      body: "<p>x<script>y</script></p>",
      imageId: 13,
      imagePosition: "left",
      cta: null,
    },
    { id: "c", type: "feature_grid", heading: "", items: [{ title: "t", text: "", iconId: 14 }] },
    { id: "d", type: "logo_strip", heading: "", logoIds: [15] },
    {
      id: "e",
      type: "product_list",
      heading: "",
      source: "manual",
      categoryId: 99,
      productIds: [98],
      limit: 6,
    },
  ];

  it("collects media ids inside every block type, but not relation ids", () => {
    const ids = collectMediaIds(genericPageEditSchema, {
      heroImageId: 10,
      sections,
      seo: { ogImageId: 16 },
    });
    expect([...ids].sort((a, b) => a - b)).toEqual([10, 11, 12, 13, 14, 15, 16]);
  });

  it("sanitizes rich text inside blocks", () => {
    const out = sanitizeRichTextFields(genericPageEditSchema.shape.sections, sections);
    expect((out[1] as { body: string }).body).toBe("<p>x</p>");
  });
});

describe("PKT datetime", () => {
  it("round-trips Pakistan time through UTC", () => {
    const date = pktInputToDate("2026-11-01T09:30");
    expect(date?.toISOString()).toBe("2026-11-01T04:30:00.000Z");
    expect(dateToPktInput(date)).toBe("2026-11-01T09:30");
  });
  it("rejects malformed input", () => {
    expect(pktInputToDate("tomorrow")).toBeNull();
    expect(pktInputToDate(null)).toBeNull();
  });
});
