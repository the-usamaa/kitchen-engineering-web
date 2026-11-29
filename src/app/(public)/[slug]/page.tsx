import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import { renderCodedPage } from "@/components/site/pages/render-coded-page";
import { getPageBySlug } from "@/db/queries/public/pages";
import { contentPageMetadata } from "@/lib/seo/page-seo";

// Blocks on purpose: see src/app/(public)/layout.tsx.
export const instant = false;

/**
 * Static pages (About, Services, Contact, FAQs, Privacy, Terms) by their editable slug. The
 * DB row says whether the page is live and holds its SEO; `key` picks the coded page.
 * Service pages live under /services/ and are redirected there.
 */
export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const page = await getPageBySlug((await params).slug);
  return page ? contentPageMetadata(page) : {};
}

export default async function StaticPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const page = await getPageBySlug(slug);
  if (!page) notFound();
  if (page.path !== `/${slug}`) permanentRedirect(page.path);
  return renderCodedPage(page);
}
