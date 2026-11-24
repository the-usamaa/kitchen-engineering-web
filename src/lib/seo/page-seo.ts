import "server-only";

import type { Metadata } from "next";

import { CODED_PAGES } from "@/components/site/pages";
import type { PublicPage } from "@/db/queries/public/pages";
import { pageMetadata } from "./page-metadata";
import { applyOverride, breadcrumbNode, faqNode, webPageNode, type SiteInfo } from "./json-ld";
import { siteNodes } from "./site-info";

export function contentPageMetadata(page: PublicPage): Promise<Metadata> {
  return pageMetadata({
    title: page.title,
    seo: page,
    path: page.path,
    descriptionFallbacks: [CODED_PAGES[page.key].summary],
    imageIds: [page.ogImageId, page.featuredImageId],
  });
}

/** WebPage (with the editor's override), breadcrumbs, and FAQPage when the page has FAQs. */
export function contentPageJsonLd(
  page: PublicPage,
  site: SiteInfo,
  homeTitle: string,
  parent?: { name: string; path: string } | null,
) {
  const coded = CODED_PAGES[page.key];
  const crumbs = [{ name: homeTitle, path: "/" }];
  if (parent) crumbs.push(parent);
  if (page.path !== "/") crumbs.push({ name: page.title, path: page.path });
  return {
    crumbs,
    nodes: [
      ...siteNodes(site),
      applyOverride(
        webPageNode(site, {
          path: page.path,
          name: page.title,
          description: page.seoDescription ?? coded.summary,
        }),
        page.schemaOverride,
      ),
      page.path === "/" ? null : breadcrumbNode(site, crumbs),
      faqNode(coded.faqs ?? []),
    ],
  };
}
