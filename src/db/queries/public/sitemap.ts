import { and, eq, isNull, or } from "drizzle-orm";
import { alias } from "drizzle-orm/mysql-core";
import { cacheLife, cacheTag } from "next/cache";

import { CACHE_TAGS } from "@/config/cache-tags";
import { db } from "@/db/client";
import { blogPosts, caseStudies, pages, productCategories, products } from "@/db/schema";
import {
  blogPostPath,
  caseStudyPath,
  categoryPath,
  codedPagePath,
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
  cacheTag(
    CACHE_TAGS.pages,
    CACHE_TAGS.caseStudies,
    CACHE_TAGS.blogPosts,
    CACHE_TAGS.categories,
    CACHE_TAGS.products,
  );

  const category = alias(productCategories, "category");
  const parentCategory = alias(productCategories, "parent_category");

  const [pageRows, studyRows, categoryRows, productRows, blogRows] = await Promise.all([
    db
      .select({
        key: pages.key,
        slug: pages.slug,
        updatedAt: pages.updatedAt,
        canonicalUrl: pages.canonicalUrl,
      })
      .from(pages)
      .where(and(isLive(pages), eq(pages.robotsIndex, true))),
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
    db
      .select({
        slug: blogPosts.slug,
        updatedAt: blogPosts.updatedAt,
        canonicalUrl: blogPosts.canonicalUrl,
      })
      .from(blogPosts)
      .where(and(isLive(blogPosts), eq(blogPosts.robotsIndex, true))),
  ]);

  return [
    ...(blogRows.length
      ? [{ path: "/blog", lastModified: blogRows[0].updatedAt, canonicalUrl: null }]
      : []),
    ...blogRows.map((row) => ({
      path: blogPostPath(row.slug),
      lastModified: row.updatedAt,
      canonicalUrl: row.canonicalUrl,
    })),
    ...pageRows.map((row) => ({
      path: codedPagePath(row.key, row.slug),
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
