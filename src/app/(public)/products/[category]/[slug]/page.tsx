import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import "@/components/site/home/home.css";
import "@/components/site/product/product.css";
import type { ProductItem } from "@/components/site/home/featured-products";
import { JsonLd } from "@/components/site/json-ld";
import { ProductView } from "@/components/site/product/product-view";
import { env } from "@/config/env";
import { LISTING_FALLBACK_TITLES } from "@/config/listing-pages";
import { productPageCopy } from "@/content/product-page";
import {
  getProductBySlug,
  listCategoryProducts,
  listFeaturedProducts,
  type ProductCard,
} from "@/db/queries/public/catalogue";
import { getPublicMedia, type PublicMedia } from "@/db/queries/public/media";
import { getHomePage } from "@/db/queries/public/pages";
import { getPublicSettings } from "@/db/queries/public/settings";
import { PRODUCTS_BASE } from "@/lib/content/paths";
import { formatPriceRange } from "@/lib/content/price";
import { sanitizeRichText } from "@/lib/content/sanitize";
import { applyOverride, breadcrumbNode, productNode, webPageNode } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { getSiteInfo, siteNodes } from "@/lib/seo/site-info";
import { resolveContact } from "@/lib/site/contact";
import { fillWhatsAppTemplate } from "@/lib/site/whatsapp";
import { normalizeFeatures } from "@/lib/validation/catalogue";

// Blocks on purpose: see src/app/(public)/layout.tsx.
export const instant = false;

const RELATED_COUNT = 4;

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

  // Hand-picked related products first, then the same category, then featured products.
  const picked = product.related.slice(0, RELATED_COUNT);
  const [sameCategory, featured] =
    picked.length < RELATED_COUNT
      ? await Promise.all([
          listCategoryProducts(product.category.id).then((r) => r.items),
          listFeaturedProducts(RELATED_COUNT * 2),
        ])
      : [[], []];
  const seen = new Set([product.id]);
  const related = [...picked, ...sameCategory, ...featured]
    .filter((p) => !seen.has(p.id) && seen.add(p.id))
    .slice(0, RELATED_COUNT);

  const features = normalizeFeatures(product.features);
  const [site, home, media, settings] = await Promise.all([
    getSiteInfo(),
    getHomePage(),
    getPublicMedia([
      ...product.imageIds,
      ...features.map((f) => f.imageId),
      product.dimensionImageId,
      ...related.flatMap((r) => [r.imageId, r.hoverImageId]),
    ]),
    getPublicSettings(),
  ]);
  const img = (id: number | null | undefined) => {
    const m: PublicMedia | undefined = id ? media[id] : undefined;
    return m ? { url: m.url, alt: m.alt } : null;
  };

  const price =
    product.priceDisplay === "range"
      ? formatPriceRange(product.priceMin, product.priceMax, product.currency)
      : null;
  const contact = resolveContact(settings.contact);
  const pageUrl = `${site.url}${product.path}`;
  const whatsappMessage = fillWhatsAppTemplate(settings.whatsapp.messageTemplate, {
    title: product.sku ? `${product.title} (${product.sku})` : product.title,
    url: pageUrl,
  });
  const descriptionHtml = product.description ? sanitizeRichText(product.description) : null;

  const crumbs = [
    { name: home?.title ?? site.name, path: "/" },
    {
      name: settings.listings.productsHeading || LISTING_FALLBACK_TITLES.products,
      path: PRODUCTS_BASE,
    },
    { name: product.category.name, path: product.category.path },
    { name: product.title, path: product.path },
  ];
  const properties = product.specifications.map((s) => ({
    name: s.label,
    value: s.unit ? `${s.value} ${s.unit}` : s.value,
  }));

  return (
    <>
      <ProductView
        id={product.id}
        title={product.title}
        sku={product.sku}
        category={{ name: product.category.name, path: product.category.path }}
        shortDescription={product.shortDescription}
        images={product.imageIds.flatMap((id) => img(id) ?? [])}
        availability={product.availability}
        price={price}
        ctaMode={product.ctaMode}
        externalUrl={product.externalUrl}
        overviewHeading={product.overviewHeading}
        overviewIntro={product.overviewIntro}
        features={features.map((f) => ({ ...f, image: img(f.imageId) }))}
        descriptionHtml={descriptionHtml || null}
        specifications={product.specifications}
        dims={{
          width: product.widthMm,
          depth: product.depthMm,
          height: product.heightMm,
          weight: product.weightKg,
        }}
        dimsDrawing={img(product.dimensionImageId)}
        related={related.map((r) => toItem(r, media))}
        whatsapp={{ number: contact.whatsappNumber, message: whatsappMessage }}
        turnstileSiteKey={env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? null}
      />
      <JsonLd
        nodes={[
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
              properties,
            }),
            product.schemaOverride,
          ),
          breadcrumbNode(site, crumbs),
        ]}
      />
    </>
  );
}

function toItem(card: ProductCard, media: Record<number, PublicMedia>): ProductItem {
  const url = (id: number | null) => (id ? (media[id]?.url ?? null) : null);
  return {
    title: card.title,
    href: card.path,
    image: url(card.imageId),
    hover: url(card.hoverImageId),
    price:
      (card.priceDisplay === "range"
        ? formatPriceRange(card.priceMin, card.priceMax, card.currency)
        : null) ?? productPageCopy.price.onRequest,
  };
}
