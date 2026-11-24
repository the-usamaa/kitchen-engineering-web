import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CODED_PAGES } from "@/components/site/pages";
import { getHomePage, getPageByKey, getPageBySlug } from "@/db/queries/public/pages";
import { contentPageJsonLd, contentPageMetadata } from "@/lib/seo/page-seo";
import { getSiteInfo } from "@/lib/seo/site-info";

// Blocks on purpose: see src/app/(public)/layout.tsx.
export const instant = false;

/**
 * Static pages (About, B2B, Contact, FAQs, Privacy, Terms) by their editable slug. The
 * DB row says whether the page is live and holds its SEO; `key` picks the coded page.
 */
export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const page = await getPageBySlug((await params).slug);
  return page ? contentPageMetadata(page) : {};
}

export default async function StaticPage({ params }: PageProps<"/[slug]">) {
  const page = await getPageBySlug((await params).slug);
  if (!page) notFound();
  const { Page, parentKey } = CODED_PAGES[page.key];
  const [site, home, parentPage] = await Promise.all([
    getSiteInfo(),
    getHomePage(),
    parentKey ? getPageByKey(parentKey) : null,
  ]);
  const parent = parentPage ? { name: parentPage.title, path: parentPage.path } : null;
  const { crumbs, nodes } = contentPageJsonLd(page, site, home?.title ?? site.name, parent);
  return <Page page={page} breadcrumbs={crumbs} jsonLd={nodes} />;
}
