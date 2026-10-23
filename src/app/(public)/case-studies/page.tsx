import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { StubPage } from "@/components/site/stub-page";
import { LISTING_FALLBACK_TITLES } from "@/config/listing-pages";
import { listPublicCaseStudies } from "@/db/queries/public/case-studies";
import { getHomePage } from "@/db/queries/public/pages";
import { getPublicSettings } from "@/db/queries/public/settings";
import { CASE_STUDIES_BASE } from "@/lib/content/paths";
import { breadcrumbNode, collectionNode } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { getSiteInfo, siteNodes } from "@/lib/seo/site-info";
import { pageParam } from "@/lib/utils/search-params";

// Blocks on purpose: see src/app/(public)/layout.tsx.
export const instant = false;

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
const pagedPath = (page: number) =>
  page > 1 ? `${CASE_STUDIES_BASE}?page=${page}` : CASE_STUDIES_BASE;

async function listing() {
  const { listings } = await getPublicSettings();
  return {
    title: listings.caseStudiesHeading || LISTING_FALLBACK_TITLES.caseStudies,
    intro: listings.caseStudiesIntro,
    description: listings.caseStudiesSeoDescription,
  };
}

export async function generateMetadata({
  searchParams,
}: PageProps<"/case-studies">): Promise<Metadata> {
  await connection();
  const { title, description, intro } = await listing();
  const page = pageParam(one((await searchParams).page));
  return pageMetadata({
    title: page > 1 ? `${title} (page ${page})` : title,
    seo: { seoDescription: description },
    path: pagedPath(page),
    descriptionFallbacks: [intro],
  });
}

export default async function CaseStudiesPage({ searchParams }: PageProps<"/case-studies">) {
  await connection();
  const page = pageParam(one((await searchParams).page));
  const [{ title, intro, description }, result, site, home] = await Promise.all([
    listing(),
    listPublicCaseStudies(page),
    getSiteInfo(),
    getHomePage(),
  ]);
  if (page > result.pageCount) notFound();
  const crumbs = [
    { name: home?.title ?? site.name, path: "/" },
    { name: title, path: CASE_STUDIES_BASE },
  ];
  return (
    <StubPage
      heading={title}
      intro={intro}
      breadcrumbs={crumbs}
      links={result.items.map((s) => ({ label: s.title, href: s.path }))}
      jsonLd={[
        ...siteNodes(site),
        collectionNode(
          site,
          { path: pagedPath(page), name: title, description: description || intro },
          result.items.map((s) => ({ name: s.title, path: s.path })),
        ),
        breadcrumbNode(site, crumbs),
      ]}
    />
  );
}
