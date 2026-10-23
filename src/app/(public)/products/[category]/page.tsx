import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { StubPage } from "@/components/site/stub-page";
import { LISTING_FALLBACK_TITLES } from "@/config/listing-pages";
import { getCategoryBySlug, listCategoryProducts } from "@/db/queries/public/catalogue";
import { getHomePage } from "@/db/queries/public/pages";
import { getPublicSettings } from "@/db/queries/public/settings";
import { PRODUCTS_BASE } from "@/lib/content/paths";
import { applyOverride, breadcrumbNode, collectionNode } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { getSiteInfo, siteNodes } from "@/lib/seo/site-info";
import { pageParam } from "@/lib/utils/search-params";

// Blocks on purpose: see src/app/(public)/layout.tsx.
export const instant = false;

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** Paginated lists canonical to themselves (docs/03): page 2 is /products/x?page=2. */
const pagedPath = (path: string, page: number) => (page > 1 ? `${path}?page=${page}` : path);

export async function generateMetadata({
  params,
  searchParams,
}: PageProps<"/products/[category]">): Promise<Metadata> {
  const category = await getCategoryBySlug((await params).category);
  if (!category) return {};
  const page = pageParam(one((await searchParams).page));
  return pageMetadata({
    title: page > 1 ? `${category.name} (page ${page})` : category.name,
    seo: category,
    path: pagedPath(category.path, page),
    descriptionFallbacks: [category.description],
    imageIds: [category.ogImageId, category.imageId],
  });
}

export default async function CategoryPage({
  params,
  searchParams,
}: PageProps<"/products/[category]">) {
  const category = await getCategoryBySlug((await params).category);
  if (!category) notFound();
  const page = pageParam(one((await searchParams).page));
  const [result, site, home, { listings }] = await Promise.all([
    listCategoryProducts(category.id, page),
    getSiteInfo(),
    getHomePage(),
    getPublicSettings(),
  ]);
  if (page > result.pageCount) notFound();

  const crumbs = [
    { name: home?.title ?? site.name, path: "/" },
    { name: listings.productsHeading || LISTING_FALLBACK_TITLES.products, path: PRODUCTS_BASE },
    ...(category.parent ? [{ name: category.parent.name, path: category.parent.path }] : []),
    { name: category.name, path: category.path },
  ];
  return (
    <StubPage
      heading={category.name}
      intro={category.description}
      breadcrumbs={crumbs}
      links={[
        ...category.children.map((c) => ({ label: c.name, href: c.path })),
        ...result.items.map((p) => ({ label: p.title, href: p.path })),
      ]}
      jsonLd={[
        ...siteNodes(site),
        applyOverride(
          collectionNode(
            site,
            {
              path: pagedPath(category.path, page),
              name: category.name,
              description: category.description,
            },
            result.items.map((p) => ({ name: p.title, path: p.path })),
          ),
          category.schemaOverride,
        ),
        breadcrumbNode(site, crumbs),
      ]}
    />
  );
}
