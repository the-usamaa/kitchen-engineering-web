import { z } from "zod";

import { AVAILABILITIES, CTA_MODES, PRICE_DISPLAYS } from "@/config/constants";

export const specificationSchema = z.object({
  group: z.string().trim().max(60).optional(),
  label: z.string().trim().min(1).max(80),
  value: z.string().trim().min(1).max(120),
  unit: z.string().trim().max(20).optional(),
});
export type Specification = z.infer<typeof specificationSchema>;

export const specificationsSchema = z.array(specificationSchema).max(80);
export const featuresSchema = z.array(z.string().trim().min(1).max(160)).max(30);

/**
 * Pricing rules shared by the admin form and the server. A range needs at least a
 * minimum; a single price is a range with min === max.
 */
export const productPricingSchema = z
  .object({
    priceDisplay: z.enum(PRICE_DISPLAYS),
    priceMin: z.number().int().positive().nullish(),
    priceMax: z.number().int().positive().nullish(),
    currency: z.string().length(3).default("PKR"),
  })
  .superRefine((value, ctx) => {
    if (value.priceDisplay === "range" && value.priceMin == null) {
      ctx.addIssue({ code: "custom", path: ["priceMin"], message: "Enter a minimum price" });
    }
    if (value.priceMin != null && value.priceMax != null && value.priceMax < value.priceMin) {
      ctx.addIssue({ code: "custom", path: ["priceMax"], message: "Must be ≥ minimum price" });
    }
  });

export const productCtaSchema = z
  .object({
    ctaMode: z.enum(CTA_MODES),
    externalUrl: z.url({ protocol: /^https?$/ }).nullish(),
  })
  .refine((value) => value.ctaMode !== "buy_link" || value.externalUrl, {
    path: ["externalUrl"],
    message: "A buy link needs a URL",
  });

export const availabilitySchema = z.enum(AVAILABILITIES);
