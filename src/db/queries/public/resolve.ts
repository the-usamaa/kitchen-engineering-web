import { and, eq, isNull, ne, or } from "drizzle-orm";
import { alias } from "drizzle-orm/mysql-core";

import { db } from "@/db/client";
import { blogPosts, caseStudies, pages, productCategories, products } from "@/db/schema";
import { codedPagePath, isServiceChild, productPath } from "@/lib/content/paths";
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
  if (first === "search") return { kind: "pass" };

  if (first === "products") {
    if (segments.length === 1) return { kind: "pass" };
    if (segments.length === 2) return liveIf(SLUG.test(second) && (await categoryIsLive(second)));
    if (segments.length === 3) return productResolution(second, third);
    return { kind: "pass" };
  }
  if (first === "blog") {
    if (segments.length === 1) return { kind: "pass" };
    if (segments.length !== 2) return { kind: "pass" };
    return liveIf(SLUG.test(second) && (await blogPostIsLive(second)));
  }
  if (first === "case-studies") {
    if (segments.length !== 2) return { kind: "pass" };
    return liveIf(SLUG.test(second) && (await caseStudyIsLive(second)));
  }
  if (first === "services" && segments.length === 2) {
    const key = SLUG.test(second) ? await livePageKey(second) : null;
    return liveIf(key !== null && isServiceChild(key));
  }
  if (segments.length === 1) return pageResolution(first);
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

async function blogPostIsLive(slug: string) {
  const [row] = await db
    .select({ id: blogPosts.id })
    .from(blogPosts)
    .where(and(eq(blogPosts.slug, slug), isLive(blogPosts)))
    .limit(1);
  return Boolean(row);
}

/** Static pages live at `/slug`; a service page asked for there moves to /services/slug. */
async function pageResolution(slug: string): Promise<PathResolution> {
  const key = SLUG.test(slug) ? await livePageKey(slug) : null;
  if (key === null) return { kind: "missing" };
  return isServiceChild(key)
    ? { kind: "redirect", to: codedPagePath(key, slug) }
    : { kind: "live" };
}

/** Key of the live page with this slug. Home lives only at "/", which is never resolved. */
async function livePageKey(slug: string) {
  const [row] = await db
    .select({ key: pages.key })
    .from(pages)
    .where(and(eq(pages.slug, slug), ne(pages.key, "home"), isLive(pages)))
    .limit(1);
  return row?.key ?? null;
}
