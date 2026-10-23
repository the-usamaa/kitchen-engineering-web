import { and, eq, isNull, ne, or } from "drizzle-orm";
import { alias } from "drizzle-orm/mysql-core";

import { db } from "@/db/client";
import { caseStudies, pages, productCategories, products } from "@/db/schema";
import { productPath } from "@/lib/content/paths";
import { isLive } from "./live";

export type PathResolution =
  | { kind: "live" }
  | { kind: "missing" }
  | { kind: "redirect"; to: string }
  /** Not a content URL (an app route, or a shape no route matches): leave it to Next.js. */
  | { kind: "pass" };

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Whether live content exists at a public path, for the proxy (docs/03: a real 404 for
 * missing or unpublished content). Pages stream with Cache Components, so by the time a
 * page could call notFound() the 200 has been sent; this check runs before that.
 * One indexed query per path. Uncached: the proxy runs outside the cache scope.
 */
export async function resolvePublicPath(segments: string[]): Promise<PathResolution> {
  const [first, second, third] = segments;
  if (segments.length === 0) return { kind: "pass" };

  if (first === "products") {
    if (segments.length === 1) return { kind: "pass" };
    if (segments.length === 2) return liveIf(SLUG.test(second) && (await categoryIsLive(second)));
    if (segments.length === 3) return productResolution(second, third);
    return { kind: "pass" };
  }
  if (first === "case-studies") {
    if (segments.length !== 2) return { kind: "pass" };
    return liveIf(SLUG.test(second) && (await caseStudyIsLive(second)));
  }
  if (segments.length === 1) return liveIf(SLUG.test(first) && (await topLevelPageIsLive(first)));
  if (segments.length === 2) {
    return liveIf(SLUG.test(first) && SLUG.test(second) && (await childPageIsLive(first, second)));
  }
  return { kind: "pass" };
}

const liveIf = (live: boolean): PathResolution => (live ? { kind: "live" } : { kind: "missing" });

const category = alias(productCategories, "category");
const parentCategory = alias(productCategories, "parent_category");
const chainLive = and(isLive(category), or(isNull(category.parentId), isLive(parentCategory)));

async function categoryIsLive(slug: string) {
  const [row] = await db
    .select({ id: category.id })
    .from(category)
    .leftJoin(parentCategory, eq(parentCategory.id, category.parentId))
    .where(and(eq(category.slug, slug), chainLive))
    .limit(1);
  return Boolean(row);
}

/** A product reached under a category other than its main one moves to its one URL. */
async function productResolution(categorySlug: string, slug: string): Promise<PathResolution> {
  if (!SLUG.test(categorySlug) || !SLUG.test(slug)) return { kind: "missing" };
  const [row] = await db
    .select({ categorySlug: category.slug })
    .from(products)
    .innerJoin(category, eq(category.id, products.categoryId))
    .leftJoin(parentCategory, eq(parentCategory.id, category.parentId))
    .where(and(eq(products.slug, slug), isLive(products), chainLive))
    .limit(1);
  if (!row) return { kind: "missing" };
  return row.categorySlug === categorySlug
    ? { kind: "live" }
    : { kind: "redirect", to: productPath(row.categorySlug, slug) };
}

async function caseStudyIsLive(slug: string) {
  const [row] = await db
    .select({ id: caseStudies.id })
    .from(caseStudies)
    .where(and(eq(caseStudies.slug, slug), isLive(caseStudies)))
    .limit(1);
  return Boolean(row);
}

async function topLevelPageIsLive(slug: string) {
  const [row] = await db
    .select({ id: pages.id })
    .from(pages)
    .where(
      and(
        eq(pages.slug, slug),
        isLive(pages),
        or(
          and(eq(pages.kind, "coded"), ne(pages.key, "home")),
          and(eq(pages.kind, "generic"), isNull(pages.parentId)),
        ),
      ),
    )
    .limit(1);
  return Boolean(row);
}

async function childPageIsLive(parentSlug: string, slug: string) {
  const parent = alias(pages, "parent");
  const [row] = await db
    .select({ id: pages.id })
    .from(pages)
    .innerJoin(parent, eq(parent.id, pages.parentId))
    .where(
      and(
        eq(pages.slug, slug),
        eq(pages.kind, "generic"),
        isLive(pages),
        eq(parent.slug, parentSlug),
        eq(parent.kind, "generic"),
        isLive(parent),
      ),
    )
    .limit(1);
  return Boolean(row);
}
