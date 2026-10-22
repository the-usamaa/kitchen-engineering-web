import type { CodedPageKey } from "@/config/constants";

/** Public path of a coded page; home is always "/". */
export function codedPagePath(key: CodedPageKey, slug: string): string {
  return key === "home" ? "/" : `/${slug}`;
}

export function genericPagePath(slug: string): string {
  return `/${slug}`;
}
