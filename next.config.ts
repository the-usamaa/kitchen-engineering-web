import type { NextConfig } from "next";

import { env } from "./src/config/env";

// Baseline headers (docs/04). CSP is added report-only in Phase 7, then enforced.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  ...(env.NEXT_PUBLIC_NOINDEX ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] : []),
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    loaderFile: "./src/lib/media/image-loader.ts",
    // Files in /public go through Next's optimizer once and are then kept for a year.
    minimumCacheTTL: 31_536_000,
    formats: ["image/webp"],
  },
  experimental: {
    // The proxy buffers request bodies; the default 10 MB would truncate 20 MB PDF uploads.
    proxyClientMaxBodySize: "21mb",
    // Build workers. Next starts one per CPU (56 on Hostinger), which the account's process
    // limits kill with SIGABRT; `build:hostinger` sets NEXT_BUILD_CPUS=1 (docs/06).
    ...(process.env.NEXT_BUILD_CPUS ? { cpus: Number(process.env.NEXT_BUILD_CPUS) } : {}),
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Pre-made WebP copies, fonts and the motion kit: cached hard by browsers and the CDN.
      {
        source: "/_w/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/:dir(home|site|brand)/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" },
        ],
      },
      {
        source: "/motion/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
    ];
  },
};

export default nextConfig;
