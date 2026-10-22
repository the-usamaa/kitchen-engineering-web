import type { CodedPageKey } from "@/config/constants";

/** Public path of a coded page; home is always "/". */
export function codedPagePath(key: CodedPageKey, slug: string): string {
  return key === "home" ? "/" : `/${slug}`;
}

/** Generic pages nest one level: /parent/child. */
export function genericPagePath(slug: string, parentSlug?: string | null): string {
  return parentSlug ? `/${parentSlug}/${slug}` : `/${slug}`;
}

export const CASE_STUDIES_BASE = "/case-studies";

export function caseStudyPath(slug: string): string {
  return `${CASE_STUDIES_BASE}/${slug}`;
}
