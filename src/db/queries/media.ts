import { and, count, desc, eq, isNull, like, or, sql, type SQL } from "drizzle-orm";

import { db } from "@/db/client";
import { media, type MediaVariant } from "@/db/schema";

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
  const [row] = await db.insert(media).values(values).returning();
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
 * anywhere in JSON (page fields, page sections, settings) whose key follows the
 * MEDIA_ID_KEY convention (…ImageId, …imageIds, …LogoId, …IconId, faviconId, documentIds).
 */
export async function findMediaUsage(id: number): Promise<MediaUsage[]> {
  const inJson = (column: string) =>
    sql
      .raw(`exists (select 1 from json_tree(${column}) j where j.type = 'integer' and j.atom = `)
      .append(sql`${id}`)
      .append(
        sql.raw(` and (
          j.key like '%imageid' or j.key like '%iconid' or j.key like '%logoid' or
          j.key like '%logo%id' or j.key like '%faviconid' or j.key like '%documentid' or
          j.path like '%imageids' or j.path like '%logoids' or j.path like '%documentids'))`),
      );
  const inArray = (column: string) =>
    sql.raw(`exists (select 1 from json_each(${column}) j where j.atom = `).append(sql`${id})`);

  const rows = await db.all<MediaUsage>(sql`
    select 'page' as entity, id, title as label from pages
      where hero_image_id = ${id} or og_image_id = ${id}
        or ${inJson("pages.fields")} or ${inJson("pages.sections")}
    union all
    select 'case study', id, title from case_studies
      where client_logo_id = ${id} or featured_image_id = ${id} or og_image_id = ${id}
        or ${inArray("case_studies.gallery_ids")}
    union all
    select 'product', id, title from products
      where og_image_id = ${id} or ${inArray("products.image_ids")}
        or ${inArray("products.document_ids")}
    union all
    select 'category', id, name from product_categories
      where image_id = ${id} or og_image_id = ${id}
    union all
    select 'setting', id, key from settings where ${inJson("settings.value")}
  `);
  return rows;
}
