import "server-only";

import { getMediaByIds } from "@/db/queries/media";
import { parseSchemaOverride } from "@/lib/validation/common";

/**
 * Content may only go live when every image it uses still exists and has alt text
 * (docs/01, docs/03). Returns an error message, or null when publishable.
 */
export async function mediaPublishProblem(ids: Set<number>): Promise<string | null> {
  if (ids.size === 0) return null;
  const found = await getMediaByIds([...ids]);
  if (found.length < ids.size) {
    return "Some selected images have been deleted. Choose them again before publishing.";
  }
  const noAlt = found.filter((m) => m.mime.startsWith("image/") && !m.altText?.trim());
  if (noAlt.length > 0) {
    return `Add alt text in the media library before publishing: ${noAlt.map((m) => m.originalFilename).join(", ")}.`;
  }
  return null;
}

/** First publish stamps publishedAt; later saves keep the original date. */
export function nextPublishedAt(status: string, current: Date | null): Date | null {
  return status === "published" ? (current ?? new Date()) : current;
}

export function seoColumnsFrom(seo: {
  seoTitle?: string | null;
  seoDescription?: string | null;
  canonicalUrl?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImageId?: number | null;
  robotsIndex: boolean;
  robotsFollow: boolean;
  focusKeyword?: string | null;
  secondaryKeywords?: string | null;
  schemaOverride?: string | null;
}) {
  return {
    seoTitle: seo.seoTitle || null,
    seoDescription: seo.seoDescription || null,
    canonicalUrl: seo.canonicalUrl || null,
    ogTitle: seo.ogTitle || null,
    ogDescription: seo.ogDescription || null,
    ogImageId: seo.ogImageId ?? null,
    robotsIndex: seo.robotsIndex,
    robotsFollow: seo.robotsFollow,
    focusKeyword: seo.focusKeyword || null,
    secondaryKeywords: seo.secondaryKeywords || null,
    schemaOverride: parseSchemaOverride(seo.schemaOverride),
  };
}
