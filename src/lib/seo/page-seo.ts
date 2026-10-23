import "server-only";

import type { Metadata } from "next";

import type { PublicPage } from "@/db/queries/public/pages";
import { pageMetadata } from "./page-metadata";
import { applyOverride, breadcrumbNode, faqNode, webPageNode, type SiteInfo } from "./json-ld";
import { siteNodes } from "./site-info";

/** Hero image, subheading and FAQ items of a coded or generic page, wherever they live. */
function pageParts(page: PublicPage) {
  if (page.kind === "generic") {
    return {
      heroImageId: page.heroImageId,
      summary: page.heroSubheading,
      faqs: page.sections.flatMap((block) => (block.type === "faq" ? block.items : [])),
    };
  }
  const fields = page.fields as Record<string, unknown>;
  const text = (key: string) => (typeof fields[key] === "string" ? (fields[key] as string) : null);
  return {
    heroImageId: typeof fields.heroImageId === "number" ? fields.heroImageId : null,
    summary: text("heroSubheading") ?? text("introText"),
    faqs:
      page.key === "faqs" && Array.isArray(fields.items)
        ? (fields.items as { question: string; answer: string }[])
        : [],
  };
}

export function contentPageMetadata(page: PublicPage): Promise<Metadata> {
  const parts = pageParts(page);
  return pageMetadata({
    title: page.title,
    seo: page,
    path: page.path,
    descriptionFallbacks: [parts.summary],
    imageIds: [page.ogImageId, parts.heroImageId],
  });
}

/** WebPage (with the editor's override), breadcrumbs, and FAQPage when the page has FAQs. */
export function contentPageJsonLd(page: PublicPage, site: SiteInfo, homeTitle: string) {
  const parts = pageParts(page);
  const crumbs = [{ name: homeTitle, path: "/" }];
  if (page.kind === "generic" && page.parent) {
    crumbs.push({ name: page.parent.title, path: `/${page.parent.slug}` });
  }
  crumbs.push({ name: page.title, path: page.path });
  return {
    crumbs,
    nodes: [
      ...siteNodes(site),
      applyOverride(
        webPageNode(site, {
          path: page.path,
          name: page.title,
          description: page.seoDescription ?? parts.summary ?? undefined,
        }),
        page.schemaOverride,
      ),
      page.path === "/" ? null : breadcrumbNode(site, crumbs),
      faqNode(parts.faqs),
    ],
  };
}
