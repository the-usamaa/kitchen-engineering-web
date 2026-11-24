import { and, asc, count, desc, eq, inArray, isNotNull, ne } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

import { CACHE_TAGS } from "@/config/cache-tags";
import { db } from "@/db/client";
import { blogPosts } from "@/db/schema";
import { blogPostPath } from "@/lib/content/paths";
import { isLive, withoutPrivate } from "./live";

export const PUBLIC_BLOG_PAGE_SIZE = 12;

export type BlogCard = {
  id: number;
  title: string;
  slug: string;
  path: string;
  excerpt: string | null;
  category: string | null;
  featuredImageId: number | null;
  featured: boolean;
  publishedAt: Date | null;
};

const cardColumns = {
  id: blogPosts.id,
  title: blogPosts.title,
  slug: blogPosts.slug,
  excerpt: blogPosts.excerpt,
  category: blogPosts.category,
  featuredImageId: blogPosts.featuredImageId,
  featured: blogPosts.featured,
  publishedAt: blogPosts.publishedAt,
};

const withPath = <T extends { slug: string }>(row: T) => ({ ...row, path: blogPostPath(row.slug) });

const order = [desc(blogPosts.featured), desc(blogPosts.publishedAt), desc(blogPosts.id)];

function tagList() {
  cacheLife("max");
  cacheTag(CACHE_TAGS.blogPosts);
}

/** Categories of live posts, for the archive filter chips. */
export async function listBlogCategories(): Promise<string[]> {
  "use cache";
  tagList();

  const rows = await db
    .selectDistinct({ category: blogPosts.category })
    .from(blogPosts)
    .where(and(isLive(blogPosts), isNotNull(blogPosts.category), ne(blogPosts.category, "")))
    .orderBy(asc(blogPosts.category));
  return rows.flatMap((r) => r.category ?? []);
}

export async function listPublicBlogPosts(page = 1, category?: string) {
  "use cache";
  tagList();

  const current = Math.max(1, page);
  const where = category
    ? and(isLive(blogPosts), eq(blogPosts.category, category))
    : isLive(blogPosts);
  const [rows, [{ total }]] = await Promise.all([
    db
      .select(cardColumns)
      .from(blogPosts)
      .where(where)
      .orderBy(...order)
      .limit(PUBLIC_BLOG_PAGE_SIZE)
      .offset((current - 1) * PUBLIC_BLOG_PAGE_SIZE),
    db.select({ total: count() }).from(blogPosts).where(where),
  ]);
  return {
    items: rows.map(withPath),
    total,
    page: current,
    pageCount: Math.max(1, Math.ceil(total / PUBLIC_BLOG_PAGE_SIZE)),
  };
}

/** Cards for hand-picked ids, in the given order; unpublished or deleted ones are dropped. */
async function loadCards(ids: number[]): Promise<BlogCard[]> {
  "use cache";
  tagList();

  const rows = await db
    .select(cardColumns)
    .from(blogPosts)
    .where(and(isLive(blogPosts), inArray(blogPosts.id, ids)));
  const byId = new Map(rows.map((row) => [row.id, withPath(row)]));
  return ids.flatMap((id) => byId.get(id) ?? []);
}

/** Newest posts other than `exceptId`, same category first, to top up a short related list. */
async function loadMoreCards(exceptId: number, category: string | null, limit: number) {
  "use cache";
  tagList();

  const rows = await db
    .select(cardColumns)
    .from(blogPosts)
    .where(and(isLive(blogPosts), ne(blogPosts.id, exceptId)))
    .orderBy(desc(blogPosts.publishedAt))
    .limit(12);
  const same = rows.filter((r) => category && r.category === category);
  const rest = rows.filter((r) => !(category && r.category === category));
  return [...same, ...rest].slice(0, limit).map(withPath);
}

export type PublicBlogPost = Omit<
  typeof blogPosts.$inferSelect,
  "authorId" | "focusKeyword" | "secondaryKeywords"
> & {
  path: string;
  related: BlogCard[];
};

export async function getBlogPostBySlug(slug: string): Promise<PublicBlogPost | null> {
  "use cache";
  tagList();
  cacheTag(CACHE_TAGS.blogPost(slug));

  const [row] = await db
    .select()
    .from(blogPosts)
    .where(and(eq(blogPosts.slug, slug), isLive(blogPosts)))
    .limit(1);
  if (!row) return null;

  const post = withoutPrivate(row);
  const picked = post.relatedPostIds.length
    ? (await loadCards(post.relatedPostIds)).filter((c) => c.id !== post.id)
    : [];
  const related =
    picked.length >= 3
      ? picked
      : [
          ...picked,
          ...(await loadMoreCards(post.id, post.category, 3)).filter(
            (c) => !picked.some((p) => p.id === c.id),
          ),
        ].slice(0, 3);
  return { ...withPath(post), related };
}
