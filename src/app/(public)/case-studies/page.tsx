import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { ArchiveView } from "@/components/site/case-studies/archive-view";
import { JsonLd } from "@/components/site/json-ld";
import { LISTING_FALLBACK_TITLES } from "@/config/listing-pages";
import { caseStudyCopy } from "@/content/case-studies";
import { listCaseStudyIndustries, listPublicCaseStudies } from "@/db/queries/public/case-studies";
import { getPublicMedia } from "@/db/queries/public/media";
import { getHomePage } from "@/db/queries/public/pages";
import { getPublicSettings } from "@/db/queries/public/settings";
import { CASE_STUDIES_BASE } from "@/lib/content/paths";
import { breadcrumbNode, collectionNode } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { getSiteInfo, siteNodes } from "@/lib/seo/site-info";
import { resolveContact } from "@/lib/site/contact";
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
  const query = await searchParams;
  const page = pageParam(one(query.page));
  const industries = await listCaseStudyIndustries();
  const asked = one(query.industry);
  const active = asked && industries.includes(asked) ? asked : null;
  const [{ title, intro, description }, result, site, home, settings] = await Promise.all([
    listing(),
    listPublicCaseStudies(page, active ?? undefined),
    getSiteInfo(),
    getHomePage(),
    getPublicSettings(),
  ]);
  if (page > result.pageCount) notFound();
  const media = await getPublicMedia(result.items.map((s) => s.featuredImageId));
  const crumbs = [
    { name: home?.title ?? site.name, path: "/" },
    { name: title, path: CASE_STUDIES_BASE },
  ];
  return (
    <>
      <JsonLd
        nodes={[
          ...siteNodes(site),
          collectionNode(
            site,
            { path: pagedPath(page), name: title, description: description || intro },
            result.items.map((s) => ({ name: s.title, path: s.path })),
          ),
          breadcrumbNode(site, crumbs),
        ]}
      />
      <ArchiveView
        cards={result.items.map((s) => {
          const m = s.featuredImageId ? media[s.featuredImageId] : undefined;
          return {
            href: s.path,
            title: s.title,
            industry: s.industry,
            location: s.location,
            image: m ? { url: m.url, alt: m.alt || s.title } : null,
          };
        })}
        total={result.total}
        industries={industries}
        active={active}
        page={page}
        pageCount={result.pageCount}
        whatsapp={{
          number: resolveContact(settings.contact).whatsappNumber,
          message: caseStudyCopy.cta.archiveMessage,
        }}
      />
    </>
  );
}
