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

export const seoSchema = z.object({
  seoTitle: z.string().trim().max(70).nullish(),
  seoDescription: z.string().trim().max(160).nullish(),
  canonicalUrl: z.url({ protocol: /^https?$/ }).nullish(),
  ogTitle: z.string().trim().max(95).nullish(),
  ogDescription: z.string().trim().max(200).nullish(),
  ogImageId: mediaIdSchema.nullish(),
  robotsIndex: z.boolean().default(true),
  robotsFollow: z.boolean().default(true),
  focusKeyword: z.string().trim().max(80).nullish(),
  schemaOverride: z.record(z.string(), z.unknown()).nullish(),
});
export type SeoInput = z.infer<typeof seoSchema>;

export const ctaSchema = z.object({
  label: z.string().trim().min(1).max(40).meta(m("Button label")),
  url: linkUrlSchema.meta(
    m("Link", { help: "A site path like /contact, or a full https:// URL." }),
  ),
});
export type Cta = z.infer<typeof ctaSchema>;
