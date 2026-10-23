import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { StubPage } from "@/components/site/stub-page";
import { getHomePage, getPageByPath } from "@/db/queries/public/pages";
import { contentPageJsonLd, contentPageMetadata } from "@/lib/seo/page-seo";
import { getSiteInfo } from "@/lib/seo/site-info";

// Blocks on purpose: see src/app/(public)/layout.tsx.
export const instant = false;

/** Coded pages (About, B2B, Contact, FAQs) by their editable slug, and top-level generic pages. */
export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const page = await getPageByPath([(await params).slug]);
  return page ? contentPageMetadata(page) : {};
}

export default async function ContentPage({ params }: PageProps<"/[slug]">) {
  const page = await getPageByPath([(await params).slug]);
  if (!page) notFound();
  const [site, home] = await Promise.all([getSiteInfo(), getHomePage()]);
  const { crumbs, nodes } = contentPageJsonLd(page, site, home?.title ?? site.name);
  const heading =
    page.kind === "coded"
      ? (page.fields as { heroHeading?: string }).heroHeading || page.title
      : page.heroHeading || page.title;
  return <StubPage heading={heading} breadcrumbs={crumbs} jsonLd={nodes} />;
}
