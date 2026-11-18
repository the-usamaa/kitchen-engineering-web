import {
  and,
  count,
  desc,
  eq,
  isNull,
  like,
  or,
  sql,
  type SQL,
  type SQLWrapper,
} from "drizzle-orm";

import { db } from "@/db/client";
import {
  blogPosts,
  caseStudies,
  media,
  pages,
  productCategories,
  products,
  settings,
  type MediaVariant,
} from "@/db/schema";
import { jsonReferencesMedia } from "@/lib/media/references";

export type Media = typeof media.$inferSelect;

export const MEDIA_PAGE_SIZE = 24;

export type MediaFilters = {
  q?: string;
  type?: "image" | "document";
  missingAlt?: boolean;
  page?: number;
  pageSize?: number;
};

export async function listMedia(filters: MediaFilters) {
  const pageSize = filters.pageSize ?? MEDIA_PAGE_SIZE;
  const page = Math.max(1, filters.page ?? 1);
  const conditions: SQL[] = [];

  if (filters.q) {
    const term = `%${filters.q.replace(/[%_]/g, "")}%`;
    conditions.push(
      or(like(media.originalFilename, term), like(media.altText, term), like(media.caption, term))!,
    );
  }
  if (filters.type === "image") conditions.push(like(media.mime, "image/%"));
  if (filters.type === "document") conditions.push(eq(media.mime, "application/pdf"));
  if (filters.missingAlt) {
    conditions.push(
      and(like(media.mime, "image/%"), or(isNull(media.altText), eq(media.altText, "")))!,
    );
  }

  const where = conditions.length ? and(...conditions) : undefined;
  const [items, [{ total }]] = await Promise.all([
    db
      .select()
      .from(media)
      .where(where)
      .orderBy(desc(media.createdAt), desc(media.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ total: count() }).from(media).where(where),
  ]);

  return { items, total, page, pageSize, pageCount: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getMedia(id: number): Promise<Media | undefined> {
  return db.query.media.findFirst({ where: eq(media.id, id) });
}

export async function getMediaByIds(ids: number[]): Promise<Media[]> {
  if (ids.length === 0) return [];
  return db.query.media.findMany({ where: (m, { inArray }) => inArray(m.id, ids) });
}

export async function insertMedia(values: typeof media.$inferInsert): Promise<Media> {
  const [{ id }] = await db.insert(media).values(values).$returningId();
  const [row] = await db.select().from(media).where(eq(media.id, id));
  return row;
}

export async function updateMediaText(
  id: number,
  values: { altText: string | null; caption: string | null },
) {
  await db.update(media).set(values).where(eq(media.id, id));
}

export async function replaceMediaFile(
  id: number,
  values: {
    storageKey: string;
    originalFilename: string;
    mime: string;
    size: number;
    width: number | null;
    height: number | null;
    variants: MediaVariant[];
  },
) {
  await db.update(media).set(values).where(eq(media.id, id));
}

export async function deleteMediaRow(id: number) {
  await db.delete(media).where(eq(media.id, id));
}

export type MediaUsage = { entity: string; id: number; label: string };

/**
 * Every record that references a media id: direct FK columns, id arrays, and ids nested
 * anywhere in settings JSON whose key follows the
 * MEDIA_ID_KEY convention (…ImageId, …imageIds, …LogoId, …IconId, faviconId, documentIds).
 * Nested JSON is walked here rather than in SQL: MySQL/MariaDB have no json_tree, and
 * settings is a small table.
 */
export async function findMediaUsage(id: number): Promise<MediaUsage[]> {
  // JSON_CONTAINS (not MEMBER OF) so the same SQL runs on MariaDB and MySQL.
  const inArray = (column: SQLWrapper) => sql`json_contains(${column}, ${String(id)})`;

  const [pageRows, caseRows, productRows, categoryRows, settingRows, blogRows] = await Promise.all([
    db
      .select({
        id: pages.id,
        label: pages.title,
      })
      .from(pages)
      .where(eq(pages.ogImageId, id))
      .orderBy(pages.id),
    db
      .select({ id: caseStudies.id, label: caseStudies.title })
      .from(caseStudies)
      .where(
        or(
          eq(caseStudies.clientLogoId, id),
          eq(caseStudies.featuredImageId, id),
          eq(caseStudies.ogImageId, id),
          eq(caseStudies.beforeImageId, id),
          eq(caseStudies.afterImageId, id),
          eq(caseStudies.testimonialImageId, id),
          inArray(caseStudies.galleryIds),
          // Story photos: an array of {line, imageId} objects.
          sql`json_contains(${caseStudies.chapters}, ${JSON.stringify({ imageId: id })})`,
        ),
      )
      .orderBy(caseStudies.id),
    db
      .select({ id: products.id, label: products.title })
      .from(products)
      .where(
        or(
          eq(products.ogImageId, id),
          eq(products.dimensionImageId, id),
          inArray(products.imageIds),
          inArray(products.documentIds),
          // Feature tiles: an array of objects, one of which may hold this imageId.
          sql`json_contains(${products.features}, ${JSON.stringify({ imageId: id })})`,
        ),
      )
      .orderBy(products.id),
    db
      .select({ id: productCategories.id, label: productCategories.name })
      .from(productCategories)
      .where(or(eq(productCategories.imageId, id), eq(productCategories.ogImageId, id)))
      .orderBy(productCategories.id),
    db
      .select({ id: settings.id, label: settings.key, value: settings.value })
      .from(settings)
      .orderBy(settings.id),
    db
      .select({ id: blogPosts.id, label: blogPosts.title })
      .from(blogPosts)
      .where(or(eq(blogPosts.featuredImageId, id), eq(blogPosts.ogImageId, id)))
      .orderBy(blogPosts.id),
  ]);

  const usage = (entity: string) => (row: { id: number; label: string }) => ({
    entity,
    id: row.id,
    label: row.label,
  });
  return [
    ...pageRows.map(usage("page")),
    ...caseRows.map(usage("case study")),
    ...blogRows.map(usage("blog post")),
    ...productRows.map(usage("product")),
    ...categoryRows.map(usage("category")),
    ...settingRows.filter((s) => jsonReferencesMedia(s.value, id)).map(usage("setting")),
  ];
}
