import type { CodedPageKey } from "@/config/constants";

/** Public path of a coded page; home is always "/". */
export function codedPagePath(key: CodedPageKey, slug: string): string {
  return key === "home" ? "/" : `/${slug}`;
}

/** The services parent page; its children link back here in breadcrumbs. */
export const SERVICES_PATH = "/services";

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
export const BUILD_PATH = "/commercial-kitchen-setup";

export function categoryPath(slug: string): string {
  return `${PRODUCTS_BASE}/${slug}`;
}

export function productPath(categorySlug: string, slug: string): string {
  return `${PRODUCTS_BASE}/${categorySlug}/${slug}`;
}
