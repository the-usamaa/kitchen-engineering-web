import type { CodedPageKey } from "@/config/constants";

/** The services parent page; its children live under it and link back in breadcrumbs. */
export const SERVICES_PATH = "/services";

/** Coded pages served at /services/<slug>: the kitchen setup page and every service page. */
export function isServiceChild(key: string): boolean {
  return key === "b2b" || key.startsWith("service-");
}

/** Public path of a coded page; home is always "/". */
export function codedPagePath(key: CodedPageKey, slug: string): string {
  if (key === "home") return "/";
  return isServiceChild(key) ? `${SERVICES_PATH}/${slug}` : `/${slug}`;
}

export const CASE_STUDIES_BASE = "/case-studies";

export function caseStudyPath(slug: string): string {
  return `${CASE_STUDIES_BASE}/${slug}`;
}

export const BLOG_BASE = "/blog";

export function blogPostPath(slug: string): string {
  return `${BLOG_BASE}/${slug}`;
}

export const PRODUCTS_BASE = "/products";
export const SEARCH_BASE = "/search";
/** The kitchen-build page, linked from the home band and the catalogue's kitchen card. */
export const BUILD_PATH = `${SERVICES_PATH}/commercial-kitchen-setup`;

export function categoryPath(slug: string): string {
  return `${PRODUCTS_BASE}/${slug}`;
}

export function productPath(categorySlug: string, slug: string): string {
  return `${PRODUCTS_BASE}/${categorySlug}/${slug}`;
}
