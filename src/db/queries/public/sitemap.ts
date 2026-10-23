import { and, eq, isNull, or } from "drizzle-orm";
import { alias } from "drizzle-orm/mysql-core";
import { cacheLife, cacheTag } from "next/cache";

import { CACHE_TAGS } from "@/config/cache-tags";
import { db } from "@/db/client";
import { caseStudies, pages, productCategories, products } from "@/db/schema";
import {
  caseStudyPath,
  categoryPath,
  codedPagePath,
  genericPagePath,
  productPath,
} from "@/lib/content/paths";
import { isLive } from "./live";

export type SitemapEntry = { path: string; lastModified: Date; canonicalUrl: string | null };

/**
 * Every public, indexable URL (docs/03). Entries whose canonical URL is overridden are
 * returned with it, so the caller can leave out pages that point elsewhere.
 */
export async function listSitemapEntries(): Promise<SitemapEntry[]> {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.pages, CACHE_TAGS.caseStudies, CACHE_TAGS.categories, CACHE_TAGS.products);

  const parentPage = alias(pages, "parent_page");
  const category = alias(productCategories, "category");
  const parentCategory = alias(productCategories, "parent_category");

  const [pageRows, studyRows, categoryRows, productRows] = await Promise.all([
    db
      .select({
        key: pages.key,
        slug: pages.slug,
        parentSlug: parentPage.slug,
        updatedAt: pages.updatedAt,
        canonicalUrl: pages.canonicalUrl,
      })
      .from(pages)
      .leftJoin(parentPage, eq(parentPage.id, pages.parentId))
      .where(
        and(
          isLive(pages),
          eq(pages.robotsIndex, true),
          or(isNull(pages.parentId), isLive(parentPage)),
        ),
      ),
    db
      .select({
        slug: caseStudies.slug,
        updatedAt: caseStudies.updatedAt,
        canonicalUrl: caseStudies.canonicalUrl,
      })
      .from(caseStudies)
      .where(and(isLive(caseStudies), eq(caseStudies.robotsIndex, true))),
    db
      .select({
        slug: category.slug,
        updatedAt: category.updatedAt,
        canonicalUrl: category.canonicalUrl,
      })
      .from(category)
      .leftJoin(parentCategory, eq(parentCategory.id, category.parentId))
      .where(
        and(
          isLive(category),
          eq(category.robotsIndex, true),
          or(isNull(category.parentId), isLive(parentCategory)),
        ),
      ),
    db
      .select({
        slug: products.slug,
        categorySlug: category.slug,
        updatedAt: products.updatedAt,
        canonicalUrl: products.canonicalUrl,
      })
      .from(products)
      .innerJoin(category, eq(category.id, products.categoryId))
      .leftJoin(parentCategory, eq(parentCategory.id, category.parentId))
      .where(
        and(
          isLive(products),
          eq(products.robotsIndex, true),
          isLive(category),
          or(isNull(category.parentId), isLive(parentCategory)),
        ),
      ),
  ]);

  return [
    ...pageRows.map((row) => ({
      path: row.key ? codedPagePath(row.key, row.slug) : genericPagePath(row.slug, row.parentSlug),
      lastModified: row.updatedAt,
      canonicalUrl: row.canonicalUrl,
    })),
    ...studyRows.map((row) => ({
      path: caseStudyPath(row.slug),
      lastModified: row.updatedAt,
      canonicalUrl: row.canonicalUrl,
    })),
    ...categoryRows.map((row) => ({
      path: categoryPath(row.slug),
      lastModified: row.updatedAt,
      canonicalUrl: row.canonicalUrl,
    })),
    ...productRows.map((row) => ({
      path: productPath(row.categorySlug, row.slug),
      lastModified: row.updatedAt,
      canonicalUrl: row.canonicalUrl,
    })),
  ];
}
