import { z } from "zod";

import { CONTENT_STATUSES, MAX_SLUG_LENGTH } from "@/config/constants";
import { m } from "@/lib/forms/meta";

export const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(MAX_SLUG_LENGTH)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens");

export const mediaIdSchema = z.number().int().positive();

export const mediaIdListSchema = z.array(mediaIdSchema).max(50);

/** Site-relative path or an absolute http(s) URL. Blocks javascript:, data: and friends. */
export const linkUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) =>
      (value.startsWith("/") && !value.startsWith("//")) ||
      /^https?:\/\//i.test(value) ||
      /^(mailto|tel):/i.test(value),
    "Must be a site path (/…) or an http(s), mailto: or tel: link",
  );

export const contentStatusSchema = z.enum(CONTENT_STATUSES);

/** SEO field group (docs/03). Fallbacks are resolved in src/lib/seo, never stored. */
export const seoSchema = z.object({
  seoTitle: z
    .string()
    .trim()
    .max(70)
    .nullish()
    .meta(
      m("SEO title", { help: "Leave empty to use the page title with the site's title template." }),
    ),
  seoDescription: z
    .string()
    .trim()
    .max(160)
    .nullish()
    .meta(m("Meta description", { widget: "textarea", help: "Aim for 120–155 characters." })),
  focusKeyword: z
    .string()
    .trim()
    .max(80)
    .nullish()
    .meta(m("Focus keyword", { help: "For your reference only; never shown on the site." })),
  secondaryKeywords: z
    .string()
    .trim()
    .max(400)
    .nullish()
    .meta(
      m("Secondary keywords", {
        help: "Comma separated, from the SEO plan. For your reference only; never shown on the site.",
      }),
    ),
  ogTitle: z.string().trim().max(95).nullish().meta(m("Social share title")),
  ogDescription: z
    .string()
    .trim()
    .max(200)
    .nullish()
    .meta(m("Social share description", { widget: "textarea" })),
  ogImageId: mediaIdSchema.nullish().meta(
    m("Social share image", {
      widget: "image",
      help: "1200×630. Falls back to the featured image, then the site default.",
    }),
  ),
  canonicalUrl: z
    .url({ protocol: /^https?$/ })
    .nullish()
    .meta(
      m("Canonical URL override", {
        help: "Leave empty unless this content is duplicated elsewhere.",
      }),
    ),
  robotsIndex: z.boolean().default(true).meta(m("Allow search engines to index this page")),
  robotsFollow: z
    .boolean()
    .default(true)
    .meta(m("Allow search engines to follow links on this page")),
  schemaOverride: z
    .string()
    .trim()
    .max(10_000)
    .nullish()
    .superRefine((value, ctx) => {
      if (value && parseSchemaOverride(value) === null) {
        ctx.addIssue({
          code: "custom",
          message: 'Must be a JSON object, e.g. {"brand": "Rational"}',
        });
      }
    })
    .meta(
      m("Structured data override (JSON-LD)", {
        widget: "textarea",
        help: "Advanced, usually empty. A JSON object merged into this page's main schema.org entry; its keys replace the generated ones.",
      }),
    ),
});

/** The override as stored: a plain JSON object, or null when empty or not an object. */
export function parseSchemaOverride(
  value: string | null | undefined,
): Record<string, unknown> | null {
  if (!value?.trim()) return null;
  try {
    const parsed: unknown = JSON.parse(value);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}
export type SeoInput = z.infer<typeof seoSchema>;

export const ctaSchema = z.object({
  label: z.string().trim().min(1).max(40).meta(m("Button label")),
  url: linkUrlSchema.meta(
    m("Link", { help: "A site path like /contact, or a full https:// URL." }),
  ),
});
export type Cta = z.infer<typeof ctaSchema>;
