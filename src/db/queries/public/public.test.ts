import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { useTestDatabase } from "@/test/mysql";

// Outside Next.js "use cache" is inert and cacheTag would throw; record the tags instead.
const tags = vi.hoisted(() => new Set<string>());
vi.mock("next/cache", () => ({
  cacheLife: () => {},
  cacheTag: (...values: string[]) => values.forEach((v) => tags.add(v)),
}));

let cleanup: () => Promise<void>;
let db: typeof import("@/db/client").db;
let schema: typeof import("@/db/schema");
let pagesQ: typeof import("./pages");
let catalogueQ: typeof import("./catalogue");
let studiesQ: typeof import("./case-studies");
let sitemapQ: typeof import("./sitemap");
let resolveQ: typeof import("./resolve");

beforeAll(async () => {
  ({ cleanup } = await useTestDatabase());
  ({ db } = await import("@/db/client"));
  schema = await import("@/db/schema");
  pagesQ = await import("./pages");
  catalogueQ = await import("./catalogue");
  studiesQ = await import("./case-studies");
  sitemapQ = await import("./sitemap");
  resolveQ = await import("./resolve");
  await seed();
});

afterAll(() => cleanup?.());
beforeEach(() => tags.clear());

const live = { status: "published" as const, publishedAt: new Date("2026-01-01T00:00:00Z") };
const ids: Record<string, number> = {};

async function insert<T extends { $inferInsert: unknown }>(
  table: T & Parameters<typeof db.insert>[0],
  name: string,
  values: T["$inferInsert"],
) {
  const [row] = await db
    .insert(table)
    .values(values as never)
    .$returningId();
  ids[name] = (row as { id: number }).id;
}

async function seed() {
  const { pages, productCategories, products, productExtraCategories, caseStudies } = schema;

  await insert(pages, "home", { key: "home", title: "Home", slug: "home", ...live });
  await insert(pages, "about", { key: "about", title: "About", slug: "about-us", ...live });
  await insert(pages, "faqs", { key: "faqs", title: "FAQs", slug: "faqs" });
  await insert(pages, "deletedPage", {
    key: "privacy",
    title: "Deleted",
    slug: "deleted-page",
    ...live,
    deletedAt: new Date(),
  });
  await insert(pages, "noindex", {
    key: "terms",
    title: "Terms",
    slug: "terms",
    robotsIndex: false,
    ...live,
  });

  await insert(productCategories, "ovens", { name: "Ovens", slug: "ovens", ...live });
  await insert(productCategories, "deck", {
    name: "Deck ovens",
    slug: "deck-ovens",
    parentId: ids.ovens,
    ...live,
  });
  await insert(productCategories, "draftCat", { name: "Coming soon", slug: "coming-soon" });
  await insert(productCategories, "underDraft", {
    name: "Under draft",
    slug: "under-draft",
    parentId: ids.draftCat,
    ...live,
  });
  await insert(productCategories, "coffee", { name: "Coffee", slug: "coffee", ...live });

  await insert(products, "deckPro", {
    title: "Deck Pro",
    slug: "deck-pro",
    categoryId: ids.deck,
    featured: true,
    ...live,
  });
  await insert(products, "deckDraft", {
    title: "Deck Draft",
    slug: "deck-draft",
    categoryId: ids.deck,
  });
  await insert(products, "deckScheduled", {
    title: "Deck Soon",
    slug: "deck-soon",
    categoryId: ids.deck,
    status: "scheduled",
    scheduledFor: new Date(Date.now() + 3_600_000),
  });
  await insert(products, "deckDeleted", {
    title: "Deck Gone",
    slug: "deck-gone",
    categoryId: ids.deck,
    ...live,
    deletedAt: new Date(),
  });
  await insert(products, "hiddenByCategory", {
    title: "Hidden by category",
    slug: "hidden-by-category",
    categoryId: ids.draftCat,
    ...live,
  });
  await insert(products, "hiddenByParent", {
    title: "Hidden by parent",
    slug: "hidden-by-parent",
    categoryId: ids.underDraft,
    ...live,
  });
  await insert(products, "espresso", {
    title: "Espresso One",
    slug: "espresso-one",
    categoryId: ids.coffee,
    ...live,
  });
  await db
    .update(products)
    .set({
      relatedProductIds: [ids.espresso, ids.deckDraft, ids.deckDeleted, ids.hiddenByCategory],
    })
    .where(eq(products.id, ids.deckPro));
  // Espresso One also shows under Deck ovens, plus a draft category it must not reveal.
  await db.insert(productExtraCategories).values([
    { productId: ids.espresso, categoryId: ids.deck },
    { productId: ids.espresso, categoryId: ids.draftCat },
  ]);

  await insert(caseStudies, "hotel", { title: "Hotel", slug: "hotel", featured: true, ...live });
  await insert(caseStudies, "cafe", { title: "Cafe", slug: "cafe", ...live });
  await insert(caseStudies, "draftStudy", { title: "Draft", slug: "draft-study" });
  await insert(caseStudies, "goneStudy", {
    title: "Gone",
    slug: "gone-study",
    ...live,
    deletedAt: new Date(),
  });
  await db
    .update(caseStudies)
    .set({ relatedCaseStudyIds: [ids.draftStudy, ids.cafe, ids.goneStudy] })
    .where(eq(caseStudies.id, ids.hotel));
}

describe("pages", () => {
  it("serves home at / only, and static pages by their database slug", async () => {
    expect((await pagesQ.getHomePage())?.path).toBe("/");
    expect(await pagesQ.getPageBySlug("home")).toBeNull();
    expect(await pagesQ.getPageBySlug("about")).toBeNull();
    const about = await pagesQ.getPageBySlug("about-us");
    expect(about).toMatchObject({ key: "about", path: "/about-us" });
    expect(about).not.toHaveProperty("authorId");
    expect(about).not.toHaveProperty("focusKeyword");
    expect(about).not.toHaveProperty("secondaryKeywords");
  });

  it("never returns drafts or deleted pages", async () => {
    expect(await pagesQ.getPageBySlug("faqs")).toBeNull();
    expect(await pagesQ.getPageBySlug("deleted-page")).toBeNull();
  });

  it("tags reads with the list tag and the slug", async () => {
    await pagesQ.getPageBySlug("about-us");
    expect([...tags].sort()).toEqual(["page:about-us", "pages"]);
  });
});

describe("catalogue", () => {
  it("lists only categories whose whole chain is live", async () => {
    const slugs = (await catalogueQ.listPublicCategories()).map((c) => c.slug).sort();
    expect(slugs).toEqual(["coffee", "deck-ovens", "ovens"]);
    expect(await catalogueQ.getCategoryBySlug("under-draft")).toBeNull();
    const ovens = await catalogueQ.getCategoryBySlug("ovens");
    expect(ovens?.children.map((c) => c.slug)).toEqual(["deck-ovens"]);
    expect(ovens).not.toHaveProperty("authorId");
  });

  it("gives product cards the second image as their hover image", async () => {
    await db
      .update(schema.products)
      .set({ imageIds: [101, 102] })
      .where(eq(schema.products.id, ids.deckPro));
    await db
      .update(schema.products)
      .set({ imageIds: [201] })
      .where(eq(schema.products.id, ids.espresso));
    const [deck, espresso] = await catalogueQ.listProductCards([ids.deckPro, ids.espresso]);
    expect(deck).toMatchObject({ imageId: 101, hoverImageId: 102 });
    expect(espresso).toMatchObject({ imageId: 201, hoverImageId: null });
    const featured = await catalogueQ.listFeaturedProducts(8);
    expect(featured.map((p) => p.hoverImageId)).toEqual([102]);
  });

  it("lists a category's live products, including ones filed there as an extra category", async () => {
    const result = await catalogueQ.listCategoryProducts(ids.deck);
    expect(result.items.map((p) => p.slug)).toEqual(["deck-pro", "espresso-one"]);
    expect(result.total).toBe(2);
    expect(result.items[1].path).toBe("/products/coffee/espresso-one");
  });

  it("hides drafts, scheduled, deleted and products in hidden categories", async () => {
    for (const slug of [
      "deck-draft",
      "deck-soon",
      "deck-gone",
      "hidden-by-category",
      "hidden-by-parent",
    ]) {
      expect(await catalogueQ.getProductBySlug(slug), slug).toBeNull();
    }
  });

  it("drops related products and extra categories that aren't public", async () => {
    const product = await catalogueQ.getProductBySlug("deck-pro");
    expect(product?.path).toBe("/products/deck-ovens/deck-pro");
    expect(product?.related.map((p) => p.slug)).toEqual(["espresso-one"]);
    const espresso = await catalogueQ.getProductBySlug("espresso-one");
    expect(espresso?.extraCategories.map((c) => c.slug)).toEqual(["deck-ovens"]);
    expect(await catalogueQ.listProductCards([ids.hiddenByParent, ids.espresso])).toHaveLength(1);
  });

  it("tags product reads with the product, the product list and the categories", async () => {
    await catalogueQ.getProductBySlug("deck-pro");
    expect(tags).toContain("product:deck-pro");
    expect(tags).toContain("products");
    expect(tags).toContain("categories");
  });
});

describe("case studies", () => {
  it("lists live case studies, featured first", async () => {
    const { items, total } = await studiesQ.listPublicCaseStudies();
    expect(items.map((s) => s.slug)).toEqual(["hotel", "cafe"]);
    expect(total).toBe(2);
    expect((await studiesQ.listLatestCaseStudies(5, "featured")).map((s) => s.slug)).toEqual([
      "hotel",
    ]);
  });

  it("hides drafts and deleted ones, also from related lists", async () => {
    expect(await studiesQ.getCaseStudyBySlug("draft-study")).toBeNull();
    expect(await studiesQ.getCaseStudyBySlug("gone-study")).toBeNull();
    const hotel = await studiesQ.getCaseStudyBySlug("hotel");
    expect(hotel?.related.map((s) => s.slug)).toEqual(["cafe"]);
    expect(tags).toContain("case-study:hotel");
    expect(tags).toContain("case-studies");
  });
});

describe("sitemap", () => {
  it("lists exactly the public, indexable URLs", async () => {
    const paths = (await sitemapQ.listSitemapEntries()).map((e) => e.path).sort();
    expect(paths).toEqual(
      [
        "/",
        "/about-us",
        "/case-studies/cafe",
        "/case-studies/hotel",
        "/products/coffee",
        "/products/coffee/espresso-one",
        "/products/deck-ovens",
        "/products/deck-ovens/deck-pro",
        "/products/ovens",
      ].sort(),
    );
  });
});

describe("resolvePublicPath (proxy 404s)", () => {
  const resolve = (path: string) => resolveQ.resolvePublicPath(path.split("/").filter(Boolean));

  it("agrees with the readers on what is live", async () => {
    for (const path of [
      "/about-us",
      "/products/ovens",
      "/products/deck-ovens/deck-pro",
      "/case-studies/hotel",
    ]) {
      expect(await resolve(path), path).toEqual({ kind: "live" });
    }
    for (const path of [
      "/home",
      "/about",
      "/faqs",
      "/deleted-page",
      "/products/coming-soon",
      "/products/under-draft",
      "/products/deck-ovens/deck-draft",
      "/products/under-draft/hidden-by-parent",
      "/case-studies/draft-study",
      "/case-studies/gone-study",
      "/products/Ovens",
      "/no-such-page",
    ]) {
      expect(await resolve(path), path).toEqual({ kind: "missing" });
    }
  });

  it("sends a product reached under another category to its main URL", async () => {
    expect(await resolve("/products/deck-ovens/espresso-one")).toEqual({
      kind: "redirect",
      to: "/products/coffee/espresso-one",
    });
  });

  it("leaves listing pages and unknown shapes to Next.js", async () => {
    for (const path of ["/", "/products", "/case-studies", "/a/b", "/a/b/c", "/case-studies/a/b"]) {
      expect(await resolve(path), path).toEqual({ kind: "pass" });
    }
  });
});
