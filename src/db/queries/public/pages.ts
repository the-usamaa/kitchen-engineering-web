import { and, eq, isNull, ne, or } from "drizzle-orm";
import { alias } from "drizzle-orm/mysql-core";
import { cacheLife, cacheTag } from "next/cache";

import { CACHE_TAGS } from "@/config/cache-tags";
import type { CodedPageKey } from "@/config/constants";
import { pageFieldSchemas, type PageFields } from "@/config/page-fields";
import { db } from "@/db/client";
import { pages } from "@/db/schema";
import { emptyValueOf } from "@/lib/forms/introspect";
import { isLive, withoutPrivate } from "./live";

type PageRow = typeof pages.$inferSelect;

/** What the public site may see of a page: no author, no editor-only focus keyword. */
type PublicPageBase = Omit<PageRow, "authorId" | "focusKeyword" | "fields" | "key">;

export type PublicCodedPage<K extends CodedPageKey = CodedPageKey> = PublicPageBase & {
  kind: "coded";
  key: K;
  fields: PageFields<K>;
  path: string;
};

export type PublicGenericPage = PublicPageBase & {
  kind: "generic";
  key: null;
  parent: { title: string; slug: string } | null;
  path: string;
};

export type PublicPage = PublicCodedPage | PublicGenericPage;

function stripPrivate(row: PageRow) {
  const rest: Partial<PageRow> = withoutPrivate(row);
  delete rest.fields;
  delete rest.key;
  return rest as PublicPageBase;
}

/** Stored fields merged over the schema's empty value, so a newly added field never breaks a page. */
function parseFields<K extends CodedPageKey>(
  key: K,
  stored: Record<string, unknown>,
): PageFields<K> {
  const schema = pageFieldSchemas[key];
  const merged = { ...(emptyValueOf(schema) as Record<string, unknown>), ...stored };
  const parsed = schema.safeParse(merged);
  return (parsed.success ? parsed.data : merged) as PageFields<K>;
}

function toCoded<K extends CodedPageKey>(row: PageRow, key: K): PublicCodedPage<K> {
  return {
    ...stripPrivate(row),
    kind: "coded",
    key,
    fields: parseFields(key, row.fields),
    path: key === "home" ? "/" : `/${row.slug}`,
  };
}

/** The home page, always at "/", or null while it isn't published. */
export async function getHomePage(): Promise<PublicCodedPage<"home"> | null> {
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
  return toCoded(row, "home");
}

/**
 * Resolves a public URL to a page: `/slug` is a coded page (by its DB slug, so editors
 * can rename it) or a top-level generic page; `/parent/child` is a generic page under a
 * live parent. Anything else, including a child requested without its parent, is null.
 */
export async function getPageByPath(segments: string[]): Promise<PublicPage | null> {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.pages, ...segments.map((slug) => CACHE_TAGS.page(slug)));

  if (segments.length === 1) {
    const [row] = await db
      .select()
      .from(pages)
      .where(
        and(
          eq(pages.slug, segments[0]),
          isLive(pages),
          or(
            and(eq(pages.kind, "coded"), ne(pages.key, "home")),
            and(eq(pages.kind, "generic"), isNull(pages.parentId)),
          ),
        ),
      )
      .limit(1);
    if (!row) return null;
    if (row.kind === "coded" && row.key) return toCoded(row, row.key);
    return { ...stripPrivate(row), kind: "generic", key: null, parent: null, path: `/${row.slug}` };
  }

  if (segments.length === 2) {
    const parent = alias(pages, "parent");
    const [found] = await db
      .select({ page: pages, parent: { title: parent.title, slug: parent.slug } })
      .from(pages)
      .innerJoin(parent, eq(parent.id, pages.parentId))
      .where(
        and(
          eq(pages.slug, segments[1]),
          eq(pages.kind, "generic"),
          isLive(pages),
          eq(parent.slug, segments[0]),
          eq(parent.kind, "generic"),
          isLive(parent),
        ),
      )
      .limit(1);
    if (!found) return null;
    return {
      ...stripPrivate(found.page),
      kind: "generic",
      key: null,
      parent: found.parent,
      path: `/${found.parent.slug}/${found.page.slug}`,
    };
  }
  return null;
}
