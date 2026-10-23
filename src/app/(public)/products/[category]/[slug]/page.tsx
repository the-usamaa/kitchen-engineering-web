import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import { StubPage } from "@/components/site/stub-page";
import { LISTING_FALLBACK_TITLES } from "@/config/listing-pages";
import { getProductBySlug } from "@/db/queries/public/catalogue";
import { getPublicMedia } from "@/db/queries/public/media";
import { getHomePage } from "@/db/queries/public/pages";
import { getPublicSettings } from "@/db/queries/public/settings";
import { PRODUCTS_BASE } from "@/lib/content/paths";
import { applyOverride, breadcrumbNode, productNode, webPageNode } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { getSiteInfo, siteNodes } from "@/lib/seo/site-info";

// Blocks on purpose: see src/app/(public)/layout.tsx.
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/products/[category]/[slug]">): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  if (!product) return {};
  return pageMetadata({
    title: product.title,
    seo: product,
    path: product.path,
    descriptionFallbacks: [product.shortDescription],
    imageIds: [product.ogImageId, product.imageIds[0]],
  });
}

export default async function ProductPage({ params }: PageProps<"/products/[category]/[slug]">) {
  const { category, slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  // One URL per product: reached under another (e.g. an extra) category, go to the main one.
  if (product.category.slug !== category) permanentRedirect(product.path);

  const [site, home, media, { listings }] = await Promise.all([
    getSiteInfo(),
    getHomePage(),
    getPublicMedia(product.imageIds),
    getPublicSettings(),
  ]);
  const crumbs = [
    { name: home?.title ?? site.name, path: "/" },
    { name: listings.productsHeading || LISTING_FALLBACK_TITLES.products, path: PRODUCTS_BASE },
    { name: product.category.name, path: product.category.path },
    { name: product.title, path: product.path },
  ];
  return (
    <StubPage
      heading={product.title}
      intro={product.shortDescription}
      breadcrumbs={crumbs}
      links={product.related.map((p) => ({ label: p.title, href: p.path }))}
      jsonLd={[
        ...siteNodes(site),
        webPageNode(site, { path: product.path, name: product.title }),
        applyOverride(
          productNode(site, {
            path: product.path,
            name: product.title,
            description: product.description || product.shortDescription,
            sku: product.sku,
            brand: product.brand,
            model: product.model,
            imageUrls: product.imageIds.flatMap((id) => media[id]?.url ?? []),
            category: product.category.name,
            priceDisplay: product.priceDisplay,
            priceMin: product.priceMin,
            priceMax: product.priceMax,
            currency: product.currency,
            availability: product.availability,
          }),
          product.schemaOverride,
        ),
        breadcrumbNode(site, crumbs),
      ]}
    />
  );
}
