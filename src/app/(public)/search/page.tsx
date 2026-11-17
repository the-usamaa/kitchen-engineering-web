import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { JsonLd } from "@/components/site/json-ld";
import { KitchensBand } from "@/components/site/home/kitchens-band";
import { FilterBar } from "@/components/site/listing/filter-bar";
import { EmptyState, MoreCategories, SearchHero } from "@/components/site/listing/listing-parts";
import { Pagination } from "@/components/site/listing/pagination";
import { ProductGrid } from "@/components/site/listing/product-grid";
import { homeCopy } from "@/content/home";
import { listingCopy } from "@/content/listing";
import { searchCatalogue, searchWords } from "@/db/queries/public/catalogue";
import { getHomePage } from "@/db/queries/public/pages";
import { getPublicSettings } from "@/db/queries/public/settings";
import { BUILD_PATH, SEARCH_BASE } from "@/lib/content/paths";
import { breadcrumbNode } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { getSiteInfo, siteNodes } from "@/lib/seo/site-info";
import { resolveContact } from "@/lib/site/contact";
import { getRailData, toListingCards } from "@/lib/site/listing-data";
import { queryParam, sortParam } from "@/lib/site/listing-url";
import { pageParam } from "@/lib/utils/search-params";
import "@/components/site/home/home.css";
import "@/components/site/listing/listing.css";

// Blocks on purpose: see src/app/(public)/layout.tsx.
export const instant = false;

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** Search results are never indexed, and every query shares one canonical address. */
export async function generateMetadata({ searchParams }: PageProps<"/search">): Promise<Metadata> {
  const q = queryParam((await searchParams).q);
  const meta = await pageMetadata({
    title: q ? `Search: ${q}` : listingCopy.search.label,
    seo: { seoDescription: listingCopy.search.description },
    path: SEARCH_BASE,
  });
  return { ...meta, robots: { index: false, follow: true } };
}

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  await connection();
  const params = await searchParams;
  const q = queryParam(params.q);
  const sort = sortParam(params.sort);
  const page = pageParam(one(params.page));
  const copy = listingCopy.search;

  const [rail, site, home, settings] = await Promise.all([
    getRailData(),
    getSiteInfo(),
    getHomePage(),
    getPublicSettings(),
  ]);
  const categorySlug = one(params.category) ?? "";
  const selected = rail.all.find((c) => c.slug === categorySlug);
  const result = await searchCatalogue({
    text: q,
    categoryIds: selected ? [selected.id] : undefined,
    sort,
    page,
  });
  if (q && result.total > 0 && page > result.pageCount) notFound();

  const cards = await toListingCards(result.items);
  const { whatsappNumber } = resolveContact(settings.contact);
  const words = searchWords(q);
  const chips = rail.all
    .filter((c) => (result.categoryCounts[c.id] ?? 0) > 0)
    .map((c) => ({ slug: c.slug, name: c.name, count: result.categoryCounts[c.id] }));
  const matched = Object.values(result.categoryCounts).reduce((sum, n) => sum + n, 0);
  const state = { q, category: selected?.slug, sort };
  const k = homeCopy.kitchens;

  return (
    <main id="main">
      <SearchHero query={q} />
      {words.length > 0 && (
        <>
          <FilterBar
            base={SEARCH_BASE}
            state={state}
            total={result.total}
            summary={`for “${q}”`}
            chips={chips}
            chipsAll={matched}
          />
          <ProductGrid
            cards={cards}
            whatsappNumber={whatsappNumber}
            words={words}
            empty={
              <EmptyState
                title={copy.noResults(q)}
                help={copy.noResultsHelp}
                whatsappNumber={whatsappNumber}
                whatsappLabel={copy.askWhatsApp}
                whatsappMessage={`Hi KE, I searched your catalogue for “${q}” and need help finding it.`}
                showAll={false}
              />
            }
            after={
              <Pagination
                base={SEARCH_BASE}
                state={state}
                page={page}
                pageCount={result.pageCount}
              />
            }
          />
        </>
      )}
      {words.length === 0 && (
        <section className="ct-grid" aria-label="Search">
          <div className="site-wrap">
            <div className="empty">
              <p>{copy.prompt}</p>
            </div>
          </div>
        </section>
      )}
      <MoreCategories label={copy.browse} rail={rail} />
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
          breadcrumbNode(site, [
            { name: home?.title ?? site.name, path: "/" },
            { name: copy.label, path: SEARCH_BASE },
          ]),
        ]}
      />
    </main>
  );
}
