import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { JsonLd } from "@/components/site/json-ld";
import { KitchensBand } from "@/components/site/home/kitchens-band";
import { FilterBar } from "@/components/site/listing/filter-bar";
import { CatalogueHero, EmptyState } from "@/components/site/listing/listing-parts";
import { Pagination } from "@/components/site/listing/pagination";
import { ProductGrid } from "@/components/site/listing/product-grid";
import { LISTING_FALLBACK_TITLES } from "@/config/listing-pages";
import { homeCopy } from "@/content/home";
import { listingCopy } from "@/content/listing";
import { listCatalogue } from "@/db/queries/public/catalogue";
import { getHomePage } from "@/db/queries/public/pages";
import { getPublicSettings } from "@/db/queries/public/settings";
import { BUILD_PATH, PRODUCTS_BASE } from "@/lib/content/paths";
import { breadcrumbNode, collectionNode } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { getSiteInfo, siteNodes } from "@/lib/seo/site-info";
import { getRailData, toListingCards } from "@/lib/site/listing-data";
import { listingHref, sortParam } from "@/lib/site/listing-url";
import { resolveContact } from "@/lib/site/contact";
import { pageParam } from "@/lib/utils/search-params";
import "@/components/site/home/home.css";
import "@/components/site/listing/listing.css";

// Blocks on purpose: see src/app/(public)/layout.tsx.
export const instant = false;

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

async function listing() {
  const { listings } = await getPublicSettings();
  return {
    title: listings.productsHeading || LISTING_FALLBACK_TITLES.products,
    intro: listings.productsIntro,
    description: listings.productsSeoDescription,
  };
}

export async function generateMetadata({
  searchParams,
}: PageProps<"/products">): Promise<Metadata> {
  const page = pageParam(one((await searchParams).page));
  const { title, description, intro } = await listing();
  return pageMetadata({
    title: page > 1 ? `${title} (page ${page})` : title,
    seo: { seoDescription: description },
    // Sorted views share the plain page's address; only the page number is part of it.
    path: listingHref(PRODUCTS_BASE, { page }),
    descriptionFallbacks: [intro, listingCopy.catalogue.fallbackIntro],
  });
}

/** Catalogue index: every machine, sorted and paged, with the categories as the way in. */
export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  await connection();
  const params = await searchParams;
  const page = pageParam(one(params.page));
  const sort = sortParam(params.sort);

  const [{ title, intro, description }, result, rail, site, home, settings] = await Promise.all([
    listing(),
    listCatalogue({ sort, page }),
    getRailData(),
    getSiteInfo(),
    getHomePage(),
    getPublicSettings(),
  ]);
  if (page > result.pageCount) notFound();

  const cards = await toListingCards(result.items);
  const { whatsappNumber } = resolveContact(settings.contact);
  const path = listingHref(PRODUCTS_BASE, { page });
  const crumbs = [
    { name: home?.title ?? site.name, path: "/" },
    { name: title, path: PRODUCTS_BASE },
  ];
  const k = homeCopy.kitchens;

  return (
    <main id="main">
      <CatalogueHero
        heading={title}
        intro={intro || listingCopy.catalogue.fallbackIntro}
        rail={{ ...rail, total: rail.total || result.total }}
      />
      <FilterBar
        base={PRODUCTS_BASE}
        state={{ sort }}
        total={result.total}
        categories={rail.tiles.map((t) => ({ name: t.name, href: t.href, count: t.count }))}
      />
      <ProductGrid
        cards={cards}
        whatsappNumber={whatsappNumber}
        empty={
          <EmptyState
            title={listingCopy.empty.heading}
            help={listingCopy.empty.help}
            whatsappNumber={whatsappNumber}
            whatsappLabel={listingCopy.empty.whatsapp}
            whatsappMessage={listingCopy.empty.message}
            showAll={false}
          />
        }
        after={
          <Pagination
            base={PRODUCTS_BASE}
            state={{ sort }}
            page={page}
            pageCount={result.pageCount}
          />
        }
      />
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
          collectionNode(
            site,
            { path, name: title, description: description || intro },
            result.items.map((p) => ({ name: p.title, path: p.path })),
          ),
          breadcrumbNode(site, crumbs),
        ]}
      />
    </main>
  );
}
