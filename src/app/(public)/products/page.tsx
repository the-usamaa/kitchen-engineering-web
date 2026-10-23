import type { Metadata } from "next";
import { connection } from "next/server";

import { StubPage } from "@/components/site/stub-page";
import { LISTING_FALLBACK_TITLES } from "@/config/listing-pages";
import { listPublicCategories } from "@/db/queries/public/catalogue";
import { getHomePage } from "@/db/queries/public/pages";
import { getPublicSettings } from "@/db/queries/public/settings";
import { PRODUCTS_BASE } from "@/lib/content/paths";
import { breadcrumbNode, collectionNode } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { getSiteInfo, siteNodes } from "@/lib/seo/site-info";

// Blocks on purpose: see src/app/(public)/layout.tsx.
export const instant = false;

async function listing() {
  const { listings } = await getPublicSettings();
  return {
    title: listings.productsHeading || LISTING_FALLBACK_TITLES.products,
    intro: listings.productsIntro,
    description: listings.productsSeoDescription,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const { title, description, intro } = await listing();
  return pageMetadata({
    title,
    seo: { seoDescription: description },
    path: PRODUCTS_BASE,
    descriptionFallbacks: [intro],
  });
}

/** Catalogue index: the top-level categories (sub-categories show on their parent). */
export default async function ProductsPage() {
  await connection();
  const [{ title, intro, description }, categories, site, home] = await Promise.all([
    listing(),
    listPublicCategories(),
    getSiteInfo(),
    getHomePage(),
  ]);
  const topLevel = categories.filter((c) => c.parentId === null);
  const crumbs = [
    { name: home?.title ?? site.name, path: "/" },
    { name: title, path: PRODUCTS_BASE },
  ];
  return (
    <StubPage
      heading={title}
      intro={intro}
      breadcrumbs={crumbs}
      links={topLevel.map((c) => ({ label: c.name, href: c.path }))}
      jsonLd={[
        ...siteNodes(site),
        collectionNode(
          site,
          { path: PRODUCTS_BASE, name: title, description: description || intro },
          topLevel.map((c) => ({ name: c.name, path: c.path })),
        ),
        breadcrumbNode(site, crumbs),
      ]}
    />
  );
}
