import { env } from "@/config/env";
import type { PublicSettings } from "@/db/queries/public/settings";
import { buildTrackingSnippet } from "@/lib/site/tracking-snippet";

/**
 * Analytics tags from Settings → Analytics. Independent of the search-engine setting and of
 * maintenance mode; off only on a staging build (NEXT_PUBLIC_NOINDEX), so test visits never
 * reach the live reports.
 */
export function TrackingTags({ settings }: { settings: PublicSettings }) {
  if (env.NEXT_PUBLIC_NOINDEX) return null;
  const snippet = buildTrackingSnippet({
    ga4Id: settings.analytics.ga4MeasurementId,
    clarityId: settings.analytics.clarityProjectId,
    requireConsent: settings.cookieBanner.enabled,
  });
  return snippet ? <script dangerouslySetInnerHTML={{ __html: snippet }} /> : null;
}
