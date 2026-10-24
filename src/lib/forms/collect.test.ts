import { describe, expect, it } from "vitest";
import { z } from "zod";

import { dateToPktInput, pktInputToDate } from "@/lib/utils/datetime";
import { collectMediaIds } from "./collect";
import { m } from "./meta";

describe("collectMediaIds", () => {
  it("finds image and document ids at any depth, but not relation ids", () => {
    const image = (label: string) =>
      z
        .number()
        .nullable()
        .meta(m(label, { widget: "image" }));
    const schema = z.object({
      heroImageId: image("Hero"),
      services: z
        .array(z.object({ title: z.string().meta(m("Title")), imageId: image("Image") }))
        .meta(m("Services", { widget: "list" })),
      seo: z.object({ ogImageId: image("Share image") }).meta(m("SEO", { widget: "group" })),
      documentIds: z
        .array(z.number().meta(m("File", { widget: "document" })))
        .meta(m("Files", { widget: "list" })),
      productIds: z
        .array(z.number())
        .meta(m("Products", { widget: "relation", relation: "products" })),
    });
    const ids = collectMediaIds(schema, {
      heroImageId: 3,
      services: [
        { title: "a", imageId: 7 },
        { title: "b", imageId: null },
      ],
      seo: { ogImageId: 9 },
      documentIds: [11],
      productIds: [98],
    });
    expect([...ids].sort((a, b) => a - b)).toEqual([3, 7, 9, 11]);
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
