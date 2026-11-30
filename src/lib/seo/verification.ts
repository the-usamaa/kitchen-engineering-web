import type { Metadata } from "next";

/** Search Console and Bing site-verification tags from Settings → Analytics. */
export function verificationMetadata(analytics: {
  gscVerification: string;
  bingVerification: string;
}): Metadata {
  const google = analytics.gscVerification.trim();
  const bing = analytics.bingVerification.trim();
  if (!google && !bing) return {};
  return {
    verification: {
      ...(google ? { google } : {}),
      ...(bing ? { other: { "msvalidate.01": bing } } : {}),
    },
  };
}
