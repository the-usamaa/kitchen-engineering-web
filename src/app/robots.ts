import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { env } from "@/config/env";
import { getPublicSettings } from "@/db/queries/public/settings";
import { absoluteUrl } from "@/lib/seo/metadata";
import { siteContext } from "@/lib/seo/page-metadata";

/**
 * Production with Settings → Search engines switched on: allow all but the dashboard and
 * APIs. Staging builds (NEXT_PUBLIC_NOINDEX) and a site not yet opened to search: block all.
 */
export default async function robots(): Promise<MetadataRoute.Robots> {
  // Request time, not build time: the build never needs the database.
  await connection();
  const { indexable } = siteContext(await getPublicSettings());
  if (!indexable) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api"] },
    sitemap: absoluteUrl(env.NEXT_PUBLIC_SITE_URL, "/sitemap.xml"),
  };
}
