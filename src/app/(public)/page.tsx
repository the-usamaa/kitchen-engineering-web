import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { StubPage } from "@/components/site/stub-page";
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

// Bare data until the Phase 6 home template; content comes from the `home` page fields.
export default async function HomePage() {
  await connection();
  const page = await getHomePage();
  if (!page) notFound();
  const site = await getSiteInfo();
  const { nodes } = contentPageJsonLd(page, site, page.title);
  return (
    <StubPage
      heading={page.fields.heroHeading || page.title}
      intro={page.fields.heroSubheading}
      jsonLd={nodes}
    />
  );
}
