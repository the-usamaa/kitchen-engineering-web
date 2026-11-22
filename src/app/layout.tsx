import type { Metadata } from "next";

import { RouteLoader } from "@/components/site/motion/route-loader";
import { env } from "@/config/env";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  // Default for anything without its own metadata (dashboard, 404). Public routes set robots
  // from their SEO fields, Settings → Search engines and NEXT_PUBLIC_NOINDEX.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-PK" className="h-full antialiased" suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        {children}
        <RouteLoader />
      </body>
    </html>
  );
}
