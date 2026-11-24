"use client";

import { useWatch } from "react-hook-form";

import { FieldRenderer } from "@/components/admin/schema-form/field-renderer";
import { objectShape } from "@/lib/forms/introspect";
import {
  DESCRIPTION_MAX,
  resolveDescription,
  resolveTitle,
  seoWarnings,
  TITLE_TARGET,
} from "@/lib/seo/fallbacks";
import { seoSchema } from "@/lib/validation/common";

const PANEL_FIELDS = [
  "seoTitle",
  "seoDescription",
  "focusKeyword",
  "secondaryKeywords",
  "ogTitle",
  "ogDescription",
  "ogImageId",
  "canonicalUrl",
  "robotsIndex",
  "robotsFollow",
  "schemaOverride",
] as const;

/**
 * SEO group editor with a live Google result preview, counters and warnings (docs/03).
 * Expects form values `title`, `slug` and `seo.*`.
 */
export function SeoPanel({
  siteUrl,
  pathForSlug,
  titleTemplate,
  fallbackDescription,
  fallbackField,
  takenTitles,
}: {
  siteUrl: string;
  /** Public path = prefix + slug (props must be serializable, so no function). */
  pathForSlug: { prefix: string; isHome?: boolean };
  titleTemplate: string;
  fallbackDescription: string;
  /** Form field whose value is the first description fallback (e.g. "content.summary"). */
  fallbackField?: string;
  takenTitles: string[];
}) {
  const [title, slug, seo] = useWatch({ name: ["title", "slug", "seo"] }) as [
    string,
    string,
    Record<string, unknown> | undefined,
  ];
  const seoTitle = (seo?.seoTitle as string | null | undefined) ?? "";
  const seoDescription = (seo?.seoDescription as string | null | undefined) ?? "";

  const resolvedTitle = resolveTitle({ seoTitle, title: title ?? "", template: titleTemplate });
  const fieldFallback = useWatch({ name: fallbackField ?? "__none__" }) as string | undefined;
  const description = resolveDescription(
    seoDescription,
    fallbackField ? fieldFallback : null,
    fallbackDescription,
  );
  const path = pathForSlug.isHome ? "/" : `${pathForSlug.prefix}${slug ?? ""}`;
  const displayUrl = `${siteUrl.replace(/^https?:\/\//, "")}${path === "/" ? "" : path.replace(/\//g, " › ")}`;
  const warnings = seoWarnings({
    resolvedTitle,
    seoDescription,
    slug: slug ?? "",
    takenTitles,
    hasOgImage: typeof seo?.ogImageId === "number",
    robotsIndex: seo?.robotsIndex !== false,
  });

  const shape = objectShape(seoSchema);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-muted mb-2 text-xs font-medium tracking-wide uppercase">
          Google preview
        </p>
        <div className="border-border rounded-md border bg-white p-4">
          <p className="text-serp-url truncate text-xs">{displayUrl}</p>
          <p className="text-serp-title mt-1 line-clamp-1 text-lg leading-snug">
            {resolvedTitle || "Untitled"}
          </p>
          <p className="text-serp-text mt-1 line-clamp-2 text-sm">
            {description || "No description: Google will choose text from the page."}
          </p>
        </div>
      </div>

      {warnings.length > 0 && (
        <ul className="flex flex-col gap-1.5" aria-label="SEO checks">
          {warnings.map((w) => (
            <li
              key={w.message}
              className={`text-xs ${w.level === "warning" ? "text-danger" : "text-muted"}`}
            >
              {w.level === "warning" ? "⚠ " : "ℹ "}
              {w.message}
            </li>
          ))}
        </ul>
      )}

      {PANEL_FIELDS.map((key) => (
        <div key={key} className="flex flex-col gap-1">
          <FieldRenderer name={`seo.${key}`} schema={shape[key]} />
          {key === "seoTitle" && (
            <Counter value={resolvedTitle} max={TITLE_TARGET} label="Resolved title" />
          )}
          {key === "seoDescription" && (
            <Counter value={seoDescription} max={DESCRIPTION_MAX} label="Description" />
          )}
        </div>
      ))}
    </div>
  );
}

function Counter({ value, max, label }: { value: string; max: number; label: string }) {
  const length = value.trim().length;
  return (
    <p
      className={`text-xs tabular-nums ${length > max ? "text-danger" : "text-muted"}`}
      aria-live="polite"
    >
      {label}: {length}/{max}
    </p>
  );
}
