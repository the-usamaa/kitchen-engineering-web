import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/site/json-ld";
import { StudyView } from "@/components/site/case-studies/study-view";
import { caseStudyCopy } from "@/content/case-studies";
import { LISTING_FALLBACK_TITLES } from "@/config/listing-pages";
import { getCaseStudyBySlug } from "@/db/queries/public/case-studies";
import { getPublicMedia } from "@/db/queries/public/media";
import { getHomePage } from "@/db/queries/public/pages";
import { getPublicSettings } from "@/db/queries/public/settings";
import { CASE_STUDIES_BASE } from "@/lib/content/paths";
import { applyOverride, articleNode, breadcrumbNode, webPageNode } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { parseVideoUrl } from "@/lib/content/video";
import { sanitizeRichText } from "@/lib/content/sanitize";
import { resolveContact } from "@/lib/site/contact";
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
  const [site, home, media, settings] = await Promise.all([
    getSiteInfo(),
    getHomePage(),
    getPublicMedia([
      study.featuredImageId,
      study.beforeImageId,
      study.afterImageId,
      study.testimonialImageId,
      ...study.galleryIds,
      ...study.chapters.map((c) => c.imageId),
      ...study.related.map((r) => r.featuredImageId),
    ]),
    getPublicSettings(),
  ]);
  const crumbs = [
    { name: home?.title ?? site.name, path: "/" },
    {
      name: settings.listings.caseStudiesHeading || LISTING_FALLBACK_TITLES.caseStudies,
      path: CASE_STUDIES_BASE,
    },
    { name: study.title, path: study.path },
  ];
  const img = (id: number | null | undefined, fallback = study.title) => {
    const m = id ? media[id] : undefined;
    return m ? { url: m.url, alt: m.alt || fallback } : null;
  };
  const html = (raw: string | null) => (raw ? sanitizeRichText(raw) : "");
  // Challenge, Solution, Results sit beside the story photos in that order; only text with no
  // photo row to sit in stays in the folded section.
  const bodies = [
    { heading: "Challenge", html: html(study.challenge) },
    { heading: "Solution", html: html(study.solution) },
    { heading: "Results", html: html(study.results) },
  ];
  const hasText = (h: string) => h.replace(/<[^>]*>/g, "").trim().length > 0;
  const sections = bodies.slice(study.chapters.length).filter((s) => hasText(s.html));
  const before = img(study.beforeImageId);
  const after = img(study.afterImageId);
  return (
    <>
      <JsonLd
        nodes={[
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
      <StudyView
        title={study.title}
        homeName={crumbs[0].name}
        listName={crumbs[1].name}
        industry={study.industry}
        location={study.location}
        dateLabel={
          study.projectDate
            ? new Intl.DateTimeFormat("en-GB", {
                month: "long",
                year: "numeric",
                timeZone: "Asia/Karachi",
              }).format(study.projectDate)
            : null
        }
        duration={study.duration}
        summary={study.summary}
        cover={img(study.featuredImageId)}
        figures={study.metrics.slice(0, 3).map((m) => ({ value: m.value, label: m.label }))}
        chapters={study.chapters.map((c, i) => ({
          line: c.line,
          heading: c.heading || null,
          html: hasText(bodies[i]?.html ?? "") ? bodies[i].html : "",
          image: img(c.imageId, c.line),
        }))}
        before={before && after ? before : null}
        after={before && after ? after : null}
        gallery={study.galleryIds.flatMap((id) => img(id) ?? [])}
        testimonial={
          study.testimonialQuote || study.testimonialVideoUrl
            ? {
                quote: study.testimonialQuote ?? "",
                author: study.testimonialAuthor,
                role: study.testimonialRole,
                video: study.testimonialVideoUrl ? parseVideoUrl(study.testimonialVideoUrl) : null,
                image: img(study.testimonialImageId, study.testimonialAuthor || study.title),
              }
            : null
        }
        sections={sections}
        related={study.related.map((r) => ({
          href: r.path,
          title: r.title,
          industry: r.industry,
          location: r.location,
          image: img(r.featuredImageId, r.title),
        }))}
        whatsapp={{
          number: resolveContact(settings.contact).whatsappNumber,
          message: caseStudyCopy.cta.studyMessage(study.title),
        }}
      />
    </>
  );
}
