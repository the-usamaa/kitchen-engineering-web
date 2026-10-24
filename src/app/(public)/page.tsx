import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { CODED_PAGES } from "@/components/site/pages";
import { getHomePage } from "@/db/queries/public/pages";
import { contentPageJsonLd, contentPageMetadata } from "@/lib/seo/page-seo";
import { getSiteInfo } from "@/lib/seo/site-info";

// Blocks on purpose: see src/app/(public)/layout.tsx.
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const page = await getHomePage();
  return page ? contentPageMetadata(page) : {};
}

/** Home: coded layout (src/components/site/pages/home.tsx); status and SEO from the dashboard. */
export default async function HomePage() {
  await connection();
  const page = await getHomePage();
  if (!page) notFound();
  const site = await getSiteInfo();
  const { crumbs, nodes } = contentPageJsonLd(page, site, page.title);
  const { Page } = CODED_PAGES.home;
  return <Page page={page} breadcrumbs={crumbs} jsonLd={nodes} />;
}
