import { and, eq, ne } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

import { CACHE_TAGS } from "@/config/cache-tags";
import type { CodedPageKey } from "@/config/constants";
import { db } from "@/db/client";
import { pages } from "@/db/schema";
import { codedPagePath } from "@/lib/content/paths";
import { isLive, withoutPrivate } from "./live";

type PageRow = typeof pages.$inferSelect;

/**
 * What the public site may see of a page: its name, slug, dates and SEO. No author, no
 * editor-only focus keyword. The page's layout and copy are coded, chosen by `key`.
 */
export type PublicPage<K extends CodedPageKey = CodedPageKey> = Omit<
  PageRow,
  "authorId" | "focusKeyword" | "secondaryKeywords" | "key"
> & { key: K; path: string };

function toPublic<K extends CodedPageKey>(row: PageRow, key: K): PublicPage<K> {
  return { ...withoutPrivate(row), key, path: codedPagePath(key, row.slug) };
}

/** The home page, always at "/", or null while it isn't published. */
export async function getHomePage(): Promise<PublicPage<"home"> | null> {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.pages);

  const [row] = await db
    .select()
    .from(pages)
    .where(and(eq(pages.key, "home"), isLive(pages)))
    .limit(1);
  if (!row) return null;
  cacheTag(CACHE_TAGS.page(row.slug));
  return toPublic(row, "home");
}

/**
 * Resolves `/slug` to a published page by its DB slug (editors can rename it). Home
 * lives at "/" only, so its slug never resolves here.
 */
export async function getPageBySlug(slug: string): Promise<PublicPage | null> {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.pages, CACHE_TAGS.page(slug));

  const [row] = await db
    .select()
    .from(pages)
    .where(and(eq(pages.slug, slug), ne(pages.key, "home"), isLive(pages)))
    .limit(1);
  return row ? toPublic(row, row.key) : null;
}

/** A published page by its key, for parents and cross-links whose slug an editor may change. */
export async function getPageByKey<K extends CodedPageKey>(key: K): Promise<PublicPage<K> | null> {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.pages);

  const [row] = await db
    .select()
    .from(pages)
    .where(and(eq(pages.key, key), isLive(pages)))
    .limit(1);
  return row ? toPublic(row, key) : null;
}
