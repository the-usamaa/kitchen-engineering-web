import "server-only";

import type { Metadata } from "next";

import { env } from "@/config/env";
import { getPublicMedia } from "@/db/queries/public/media";
import { getPublicSettings, type PublicSettings } from "@/db/queries/public/settings";
import { buildMetadata, type MetadataInput } from "./metadata";

/** Site-wide values every page's metadata and JSON-LD need. */
/** Last-resort share image, so every public page carries an og:image (CLAUDE.md non-negotiable). */
const FALLBACK_OG = {
  url: "/home/hero.jpg",
  width: 1376,
  height: 768,
  alt: "A cook working in a commercial kitchen",
} as const;

export function siteContext(settings: PublicSettings) {
  return {
    url: env.NEXT_PUBLIC_SITE_URL,
    name: settings.general.siteName,
    titleTemplate: settings.general.titleTemplate || "%s",
    defaultDescription: settings.seoDefaults.defaultDescription,
    indexable: settings.robots.allowIndexing && !env.NEXT_PUBLIC_NOINDEX,
  };
}

/**
 * Metadata for a public page. `imageIds` are tried in order (og_image_id first, then
 * the featured image); the site's default share image is the last fallback.
 */
export async function pageMetadata(
  input: Omit<MetadataInput, "image" | "site"> & { imageIds?: (number | null | undefined)[] },
): Promise<Metadata> {
  const settings = await getPublicSettings();
  const candidates = [...(input.imageIds ?? []), settings.seoDefaults.defaultOgImageId];
  const media = await getPublicMedia(candidates);
  const found = candidates.map((id) => (id ? media[id] : undefined)).find(Boolean);
  return buildMetadata({
    ...input,
    image: found
      ? { url: found.url, width: found.width, height: found.height, alt: found.alt }
      : FALLBACK_OG,
    site: siteContext(settings),
  });
}
