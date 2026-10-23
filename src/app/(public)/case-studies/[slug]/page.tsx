import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { StubPage } from "@/components/site/stub-page";
import { LISTING_FALLBACK_TITLES } from "@/config/listing-pages";
import { getCaseStudyBySlug } from "@/db/queries/public/case-studies";
import { getPublicMedia } from "@/db/queries/public/media";
import { getHomePage } from "@/db/queries/public/pages";
import { getPublicSettings } from "@/db/queries/public/settings";
import { CASE_STUDIES_BASE } from "@/lib/content/paths";
import { applyOverride, articleNode, breadcrumbNode, webPageNode } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { getSiteInfo, siteNodes } from "@/lib/seo/site-info";

// Blocks on purpose: see src/app/(public)/layout.tsx.
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/case-studies/[slug]">): Promise<Metadata> {
  const study = await getCaseStudyBySlug((await params).slug);
  if (!study) return {};
  return pageMetadata({
    title: study.title,
    seo: study,
    path: study.path,
    type: "article",
    descriptionFallbacks: [study.summary],
    imageIds: [study.ogImageId, study.featuredImageId],
  });
}

export default async function CaseStudyPage({ params }: PageProps<"/case-studies/[slug]">) {
  const study = await getCaseStudyBySlug((await params).slug);
  if (!study) notFound();
  const [site, home, media, { listings }] = await Promise.all([
    getSiteInfo(),
    getHomePage(),
    getPublicMedia([study.featuredImageId, ...study.galleryIds]),
    getPublicSettings(),
  ]);
  const crumbs = [
    { name: home?.title ?? site.name, path: "/" },
    {
      name: listings.caseStudiesHeading || LISTING_FALLBACK_TITLES.caseStudies,
      path: CASE_STUDIES_BASE,
    },
    { name: study.title, path: study.path },
  ];
  return (
    <StubPage
      heading={study.title}
      intro={study.summary}
      breadcrumbs={crumbs}
      links={study.related.map((s) => ({ label: s.title, href: s.path }))}
      jsonLd={[
        ...siteNodes(site),
        webPageNode(site, { path: study.path, name: study.title }),
        applyOverride(
          articleNode(site, {
            path: study.path,
            headline: study.title,
            description: study.summary,
            imageUrls: [study.featuredImageId, ...study.galleryIds].flatMap((id) =>
              id && media[id] ? media[id].url : [],
            ),
            datePublished: study.publishedAt,
            dateModified: study.updatedAt,
          }),
          study.schemaOverride,
        ),
        breadcrumbNode(site, crumbs),
      ]}
    />
  );
}
