import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { listSitemapEntries } from "@/db/queries/public/sitemap";
import { absoluteUrl } from "@/lib/seo/metadata";
import { env } from "@/config/env";

/**
 * Published, indexable URLs with their real last change (docs/03). A page whose canonical
 * points elsewhere is left out: the sitemap lists canonical URLs only. Split with
 * generateSitemaps once the site passes ~500 URLs.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Request time, not build time: the build never needs the database.
  await connection();
  const entries = await listSitemapEntries();
  return entries.flatMap((entry) => {
    const url = absoluteUrl(env.NEXT_PUBLIC_SITE_URL, entry.path);
    if (entry.canonicalUrl && absoluteUrl(env.NEXT_PUBLIC_SITE_URL, entry.canonicalUrl) !== url) {
      return [];
    }
    return [{ url, lastModified: entry.lastModified }];
  });
}
