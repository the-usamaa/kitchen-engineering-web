import "server-only";

import { env } from "@/config/env";
import { listOtherTitles } from "@/db/queries/pages";
import { getSettingForEdit } from "@/db/queries/settings";
import { normalizeTitle, resolveTitle } from "@/lib/seo/fallbacks";

/** Everything the SEO panel needs from the server for one record. */
export async function loadSeoContext(except: Parameters<typeof listOtherTitles>[0]) {
  const [general, seoDefaults, others] = await Promise.all([
    getSettingForEdit("general"),
    getSettingForEdit("seoDefaults"),
    listOtherTitles(except),
  ]);
  return {
    siteUrl: env.NEXT_PUBLIC_SITE_URL,
    titleTemplate: general.titleTemplate,
    fallbackDescription: seoDefaults.defaultDescription,
    takenTitles: others.map((o) =>
      normalizeTitle(
        resolveTitle({ seoTitle: o.seoTitle, title: o.title, template: general.titleTemplate }),
      ),
    ),
  };
}

type SeoRecord = {
  seoTitle: string | null;
  seoDescription: string | null;
  focusKeyword: string | null;
  secondaryKeywords: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImageId: number | null;
  canonicalUrl: string | null;
  robotsIndex: boolean;
  robotsFollow: boolean;
  schemaOverride: Record<string, unknown> | null;
};

/** The SEO group of a record as form values. */
export function seoFormValues(r: SeoRecord) {
  return {
    seoTitle: r.seoTitle,
    seoDescription: r.seoDescription,
    focusKeyword: r.focusKeyword,
    secondaryKeywords: r.secondaryKeywords,
    ogTitle: r.ogTitle,
    ogDescription: r.ogDescription,
    ogImageId: r.ogImageId,
    canonicalUrl: r.canonicalUrl,
    robotsIndex: r.robotsIndex,
    robotsFollow: r.robotsFollow,
    // Edited as text; parsed back into an object on save (seoColumnsFrom).
    schemaOverride: r.schemaOverride ? JSON.stringify(r.schemaOverride, null, 2) : null,
  };
}
