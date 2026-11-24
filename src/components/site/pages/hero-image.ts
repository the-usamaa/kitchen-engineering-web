import "server-only";

import { getPublicMedia } from "@/db/queries/public/media";

/**
 * The page's hero picture: the featured image set in the dashboard when there is one,
 * otherwise the coded default. Alt text for an uploaded image comes from the media library.
 */
export async function heroImage(
  featuredImageId: number | null | undefined,
  fallback: { src: string; alt: string },
): Promise<{ src: string; alt: string }> {
  if (!featuredImageId) return fallback;
  const media = (await getPublicMedia([featuredImageId]))[featuredImageId];
  return media ? { src: media.url, alt: media.alt || fallback.alt } : fallback;
}
