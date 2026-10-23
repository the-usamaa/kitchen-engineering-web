import { inArray } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

import { CACHE_TAGS } from "@/config/cache-tags";
import { db } from "@/db/client";
import { media } from "@/db/schema";
import { publicMediaUrl } from "@/lib/media/storage";

export type PublicMedia = {
  id: number;
  url: string;
  alt: string;
  caption: string | null;
  mime: string;
  width: number | null;
  height: number | null;
  variants: { url: string; width: number; format: "webp" | "avif" }[];
};

/**
 * Media for public pages, keyed by id. Ids that no longer exist are simply absent, so
 * callers skip them. Media has no draft state; what is linked from live content is public.
 */
export async function getPublicMedia(ids: (number | null | undefined)[]) {
  const wanted = [...new Set(ids.filter((id): id is number => typeof id === "number"))].sort(
    (a, b) => a - b,
  );
  if (wanted.length === 0) return {} as Record<number, PublicMedia>;
  return loadMedia(wanted);
}

async function loadMedia(ids: number[]): Promise<Record<number, PublicMedia>> {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.media);

  const rows = await db.select().from(media).where(inArray(media.id, ids));
  return Object.fromEntries(
    rows.map((row) => [
      row.id,
      {
        id: row.id,
        url: publicMediaUrl(row.storageKey),
        alt: row.altText ?? "",
        caption: row.caption,
        mime: row.mime,
        width: row.width,
        height: row.height,
        variants: row.variants.map((v) => ({
          url: publicMediaUrl(v.storageKey),
          width: v.width,
          format: v.format,
        })),
      },
    ]),
  );
}
