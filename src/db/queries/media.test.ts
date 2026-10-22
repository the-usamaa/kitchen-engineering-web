import { describe, expect, it, beforeAll, afterAll } from "vitest";

import { useTestDatabase } from "@/test/mysql";
import { jsonReferencesMedia } from "@/lib/media/references";

describe("jsonReferencesMedia", () => {
  it("matches ids under media-named keys at any depth, including arrays", () => {
    expect(jsonReferencesMedia({ heroImageId: 7 }, 7)).toBe(true);
    expect(jsonReferencesMedia({ blocks: [{ items: [{ logoId: 7 }] }] }, 7)).toBe(true);
    expect(jsonReferencesMedia({ gallery: { imageIds: [3, 7] } }, 7)).toBe(true);
    expect(jsonReferencesMedia([{ documentIds: [7] }], 7)).toBe(true);
  });

  it("ignores the same number under other keys, other ids and strings", () => {
    expect(jsonReferencesMedia({ count: 7, productIds: [7] }, 7)).toBe(false);
    expect(jsonReferencesMedia({ imageIds: [17, 70] }, 7)).toBe(false);
    expect(jsonReferencesMedia({ heroImageId: "7" }, 7)).toBe(false);
    expect(jsonReferencesMedia(null, 7)).toBe(false);
  });
});

let cleanup: () => Promise<void>;
let db: typeof import("@/db/client").db;
let schema: typeof import("@/db/schema");
let q: typeof import("./media");

beforeAll(async () => {
  ({ cleanup } = await useTestDatabase());
  ({ db } = await import("@/db/client"));
  schema = await import("@/db/schema");
  q = await import("./media");
});

afterAll(() => cleanup?.());

const addMedia = async (key: string) =>
  (
    await q.insertMedia({
      storageKey: key,
      originalFilename: `${key}.jpg`,
      mime: "image/jpeg",
      size: 1,
    })
  ).id;

describe("findMediaUsage", () => {
  it("finds every kind of reference and nothing else", async () => {
    const used = await addMedia("used");
    const other = await addMedia("other");
    const { pages, caseStudies, productCategories, products, settings } = schema;

    await db.insert(pages).values([
      { kind: "generic", title: "Hero", slug: "hero", heroImageId: used },
      {
        kind: "generic",
        title: "Nested block",
        slug: "nested",
        sections: [{ id: "b1", type: "gallery", items: [{ imageId: used }] }] as never,
      },
      {
        kind: "coded",
        key: "about",
        title: "Coded",
        slug: "about",
        fields: { team: [{ photoImageId: used }] },
      },
      // Same number under a key that isn't a media reference: not a use.
      { kind: "generic", title: "Decoy", slug: "decoy", fields: { columns: used } },
      { kind: "generic", title: "Other image", slug: "other", heroImageId: other },
    ]);
    const [{ id: categoryId }] = await db
      .insert(productCategories)
      .values({ name: "Ovens", slug: "ovens", imageId: used })
      .$returningId();
    await db.insert(products).values([
      { title: "Gallery product", slug: "p1", categoryId, imageIds: [other, used] },
      { title: "Brochure product", slug: "p2", categoryId, documentIds: [used] },
      {
        title: "Unrelated product",
        slug: "p3",
        categoryId,
        imageIds: [other],
        relatedProductIds: [used],
      },
    ]);
    await db.insert(caseStudies).values([
      { title: "Logo study", slug: "c1", clientLogoId: used },
      { title: "Gallery study", slug: "c2", galleryIds: [used] },
      { title: "Unrelated study", slug: "c3", relatedCaseStudyIds: [used] },
    ]);
    await db.insert(settings).values([
      { key: "general", value: { siteName: "KE", logoId: used, faviconId: other } },
      { key: "social", value: { followers: used } },
    ]);

    const usage = await q.findMediaUsage(used);
    expect(usage.map((u) => `${u.entity}: ${u.label}`)).toEqual([
      "page: Hero",
      "page: Nested block",
      "page: Coded",
      "case study: Logo study",
      "case study: Gallery study",
      "product: Gallery product",
      "product: Brochure product",
      "category: Ovens",
      "setting: general",
    ]);

    expect((await q.findMediaUsage(other)).map((u) => u.label)).toEqual([
      "Other image",
      "Gallery product",
      "Unrelated product",
      "general",
    ]);
    expect(await q.findMediaUsage(await addMedia("unused"))).toEqual([]);
  });

  it("reads JSON columns back as values, not strings", async () => {
    const [row] = await db.select().from(schema.settings).limit(1);
    expect(typeof row.value).toBe("object");
  });
});
