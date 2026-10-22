import { MAX_SLUG_LENGTH } from "@/config/constants";

/** SEO fallbacks and dashboard warnings (docs/03). Pure, so the SERP preview and the
 *  public metadata (Phase 5) resolve titles and descriptions identically. */

export const TITLE_TARGET = 60;
export const DESCRIPTION_MAX = 155;
export const DESCRIPTION_MIN = 120;

export function resolveTitle(input: { seoTitle?: string | null; title: string; template: string }) {
  const override = input.seoTitle?.trim();
  if (override) return override;
  return input.template.includes("%s")
    ? input.template.replace("%s", input.title.trim())
    : input.title.trim();
}

/** Trims to the limit on a word boundary, adding an ellipsis when cut. */
export function truncate(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

export function resolveDescription(...candidates: (string | null | undefined)[]): string {
  const first = candidates.map((c) => c?.trim()).find((c) => c);
  return first ? truncate(first, DESCRIPTION_MAX) : "";
}

export function normalizeTitle(title: string): string {
  return title.trim().toLowerCase().replace(/\s+/g, " ");
}

export type SeoWarning = { level: "warning" | "info"; message: string };

export function seoWarnings(input: {
  resolvedTitle: string;
  seoDescription?: string | null;
  slug: string;
  takenTitles: readonly string[];
  hasOgImage: boolean;
  robotsIndex: boolean;
}): SeoWarning[] {
  const warnings: SeoWarning[] = [];
  const description = input.seoDescription?.trim() ?? "";

  if (!description) {
    warnings.push({
      level: "warning",
      message: "No meta description. Search engines will pick their own snippet.",
    });
  } else if (description.length < DESCRIPTION_MIN) {
    warnings.push({
      level: "info",
      message: `Description is short (${description.length} characters); aim for ${DESCRIPTION_MIN}–${DESCRIPTION_MAX}.`,
    });
  }
  if (input.resolvedTitle.length > TITLE_TARGET) {
    warnings.push({
      level: "warning",
      message: `Title is ${input.resolvedTitle.length} characters; Google usually cuts off after about ${TITLE_TARGET}.`,
    });
  }
  if (input.takenTitles.includes(normalizeTitle(input.resolvedTitle))) {
    warnings.push({
      level: "warning",
      message: "Another page on the site already uses this title.",
    });
  }
  if (input.slug.length > MAX_SLUG_LENGTH) {
    warnings.push({ level: "warning", message: `URL slug is over ${MAX_SLUG_LENGTH} characters.` });
  }
  if (!input.hasOgImage) {
    warnings.push({
      level: "info",
      message: "No social share image; the featured image or site default will be used.",
    });
  }
  if (!input.robotsIndex) {
    warnings.push({
      level: "info",
      message: "This page is set to noindex and will not appear in search results.",
    });
  }
  return warnings;
}
