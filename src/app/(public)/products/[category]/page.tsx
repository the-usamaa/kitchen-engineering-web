import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/site/json-ld";
import { KitchensBand } from "@/components/site/home/kitchens-band";
import { FilterBar } from "@/components/site/listing/filter-bar";
import {
  CategoryHero,
  EmptyState,
  MoreCategories,
  type CategoryChip,
} from "@/components/site/listing/listing-parts";
import { Pagination } from "@/components/site/listing/pagination";
import { ProductGrid } from "@/components/site/listing/product-grid";
import { LISTING_FALLBACK_TITLES } from "@/config/listing-pages";
import { homeCopy } from "@/content/home";
import { listingCopy } from "@/content/listing";
import { getCategoryBySlug, listCatalogue } from "@/db/queries/public/catalogue";
import { getPublicMedia } from "@/db/queries/public/media";
import { getHomePage } from "@/db/queries/public/pages";
import { getPublicSettings } from "@/db/queries/public/settings";
import { BUILD_PATH, PRODUCTS_BASE } from "@/lib/content/paths";
import { applyOverride, breadcrumbNode, collectionNode } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { getSiteInfo, siteNodes } from "@/lib/seo/site-info";
import { resolveContact } from "@/lib/site/contact";
import { getRailData, toListingCards } from "@/lib/site/listing-data";
import { listingHref, sortParam } from "@/lib/site/listing-url";
import { pageParam } from "@/lib/utils/search-params";
import "@/components/site/home/home.css";
import "@/components/site/listing/listing.css";

// Blocks on purpose: see src/app/(public)/layout.tsx.
export const instant = false;

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** Paginated lists canonical to themselves (docs/03): page 2 is /products/x?page=2. Sorting is not part of the address. */
const pagedPath = (path: string, page: number) => listingHref(path, { page });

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
  const query = await searchParams;
  const page = pageParam(one(query.page));
  const sort = sortParam(query.sort);

  const [result, rail, site, home, settings] = await Promise.all([
    // A parent category lists its sub-categories' machines too.
    listCatalogue({
      categoryIds: [category.id, ...category.children.map((c) => c.id)],
      sort,
      page,
    }),
    getRailData(),
    getSiteInfo(),
    getHomePage(),
    getPublicSettings(),
  ]);
  if (page > result.pageCount) notFound();

  const [cards, media] = await Promise.all([
    toListingCards(result.items),
    getPublicMedia([category.imageId]),
  ]);
  const { whatsappNumber } = resolveContact(settings.contact);
  const art = category.imageId ? media[category.imageId] : undefined;

  // The top-level category this page belongs to; its sub-categories get their own chip row.
  const top = category.parent ?? category;
  const chip = (c: { name: string; path: string; id: number }, current: boolean): CategoryChip => ({
    name: c.name,
    href: c.path,
    count: rail.counts[c.id] ?? 0,
    current,
  });
  const chips = rail.all.filter((c) => c.parentId === null).map((c) => chip(c, c.id === top.id));
  const insideChips = rail.all
    .filter((c) => c.parentId === top.id)
    .map((c) => chip(c, c.id === category.id));

  const listingTitle = settings.listings.productsHeading || LISTING_FALLBACK_TITLES.products;
  const crumbs = [
    { name: home?.title ?? site.name, path: "/" },
    { name: listingTitle, path: PRODUCTS_BASE },
    ...(category.parent ? [{ name: category.parent.name, path: category.parent.path }] : []),
    { name: category.name, path: category.path },
  ];
  const k = homeCopy.kitchens;

  return (
    <main id="main">
      <CategoryHero
        name={category.name}
        description={category.description}
        image={art ? { url: art.url, alt: art.alt } : null}
        count={result.total}
        chips={chips}
        insideChips={insideChips}
        totalCount={rail.total}
      />
      <FilterBar base={category.path} state={{ sort }} total={result.total} />
      <ProductGrid
        cards={cards}
        whatsappNumber={whatsappNumber}
        empty={
          <EmptyState
            title={listingCopy.empty.heading}
            help={listingCopy.empty.help}
            whatsappNumber={whatsappNumber}
            whatsappLabel={listingCopy.empty.whatsapp}
            whatsappMessage={`Hi KE, I'm looking for ${category.name.toLowerCase()}.`}
          />
        }
        after={
          <Pagination
            base={category.path}
            state={{ sort }}
            page={page}
            pageCount={result.pageCount}
          />
        }
      />
      <MoreCategories label={listingCopy.category.others} rail={rail} current={top.slug} />
      <KitchensBand
        label={k.label}
        heading={k.heading}
        body={k.body}
        steps={k.steps}
        cta={k.cta}
        href={BUILD_PATH}
      />
      <JsonLd
        nodes={[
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
    </main>
  );
}
