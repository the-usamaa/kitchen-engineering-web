import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { StubPage } from "@/components/site/stub-page";
import { getHomePage, getPageByPath } from "@/db/queries/public/pages";
import { contentPageJsonLd, contentPageMetadata } from "@/lib/seo/page-seo";
import { getSiteInfo } from "@/lib/seo/site-info";

// Blocks on purpose: see src/app/(public)/layout.tsx.
export const instant = false;

/** Generic pages nested one level under a live parent: /parent/child. */
export async function generateMetadata({
  params,
}: PageProps<"/[slug]/[child]">): Promise<Metadata> {
  const { slug, child } = await params;
  const page = await getPageByPath([slug, child]);
  return page ? contentPageMetadata(page) : {};
}

export default async function ChildPage({ params }: PageProps<"/[slug]/[child]">) {
  const { slug, child } = await params;
  const page = await getPageByPath([slug, child]);
  if (!page || page.kind !== "generic") notFound();
  const [site, home] = await Promise.all([getSiteInfo(), getHomePage()]);
  const { crumbs, nodes } = contentPageJsonLd(page, site, home?.title ?? site.name);
  return <StubPage heading={page.heroHeading || page.title} breadcrumbs={crumbs} jsonLd={nodes} />;
}
