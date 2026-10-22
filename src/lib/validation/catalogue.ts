import { z } from "zod";

import { AVAILABILITIES, CONTENT_STATUSES, CTA_MODES, PRICE_DISPLAYS } from "@/config/constants";
import { m } from "@/lib/forms/meta";
import { mediaIdSchema, seoSchema, slugSchema } from "./common";
import { scheduleRule } from "./schedule";

export const specificationSchema = z.object({
  group: z
    .string()
    .trim()
    .max(60)
    .optional()
    .meta(m("Group", { placeholder: "Technical" })),
  label: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .meta(m("Label", { placeholder: "Power" })),
  value: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .meta(m("Value", { placeholder: "3.5" })),
  unit: z
    .string()
    .trim()
    .max(20)
    .optional()
    .meta(m("Unit", { placeholder: "kW" })),
});
export type Specification = z.infer<typeof specificationSchema>;

export const specificationsSchema = z.array(specificationSchema).max(80);
export const featuresSchema = z.array(z.string().trim().min(1).max(160)).max(30);

type PricingValue = { priceDisplay: string; priceMin?: number | null; priceMax?: number | null };

/** A range needs a minimum; the maximum may be empty (a single price) but not lower. */
function pricingRule(value: PricingValue, ctx: z.RefinementCtx) {
  if (value.priceDisplay === "range" && value.priceMin == null) {
    ctx.addIssue({ code: "custom", path: ["priceMin"], message: "Enter a minimum price" });
  }
  if (value.priceMin != null && value.priceMax != null && value.priceMax < value.priceMin) {
    ctx.addIssue({ code: "custom", path: ["priceMax"], message: "Must be ≥ minimum price" });
  }
}

function ctaRule(value: { ctaMode: string; externalUrl?: string | null }, ctx: z.RefinementCtx) {
  if (value.ctaMode === "buy_link" && !value.externalUrl) {
    ctx.addIssue({ code: "custom", path: ["externalUrl"], message: "A buy link needs a URL" });
  }
}

/** Pricing rules shared by the admin form and the server (kept for seed validation). */
export const productPricingSchema = z
  .object({
    priceDisplay: z.enum(PRICE_DISPLAYS),
    priceMin: z.number().int().positive().nullish(),
    priceMax: z.number().int().positive().nullish(),
    currency: z.string().length(3).default("PKR"),
  })
  .superRefine(pricingRule);

export const productCtaSchema = z
  .object({
    ctaMode: z.enum(CTA_MODES),
    externalUrl: z.url({ protocol: /^https?$/ }).nullish(),
  })
  .superRefine(ctaRule);

export const availabilitySchema = z.enum(AVAILABILITIES);

const price = (label: string) =>
  z
    .number({ error: "Enter a number" })
    .int("Whole rupees only")
    .positive()
    .max(1_000_000_000)
    .nullable()
    .meta(m(label));

export const productTitleSchema = z.string().trim().min(1).max(160).meta(m("Product name"));
export const newProductSchema = z.object({
  title: productTitleSchema,
  slug: slugSchema.meta(m("URL slug")),
});

/** The editable product fields (docs/02), excluding title/slug/status/SEO. */
export const productContentSchema = z
  .object({
    categoryId: z
      .number({ error: "Choose a category" })
      .int()
      .positive()
      .meta(
        m("Primary category", {
          widget: "relation",
          relation: "categories",
          help: "Sets the URL: /products/{category}/{product}.",
        }),
      ),
    extraCategoryIds: z
      .array(z.number().int().positive())
      .max(10)
      .meta(m("Also list in", { widget: "relation", relation: "categories" })),
    sku: z
      .string()
      .trim()
      .max(60)
      .meta(m("SKU", { help: "Optional, must be unique." })),
    brand: z.string().trim().max(80).meta(m("Brand")),
    model: z.string().trim().max(80).meta(m("Model")),
    shortDescription: z
      .string()
      .trim()
      .max(300)
      .meta(
        m("Short description", {
          widget: "textarea",
          help: "Required to publish. Used on cards and as the fallback meta description.",
        }),
      ),
    description: z
      .string()
      .max(50_000)
      .meta(m("Full description", { widget: "rich_text" })),
    imageIds: z
      .array(
        z
          .number({ error: "Choose an image" })
          .int()
          .positive()
          .meta(m("Image", { widget: "image" })),
      )
      .max(20)
      .meta(
        m("Images", {
          itemLabel: "Image",
          help: "The first image is the main one. At least one is required to publish.",
        }),
      ),
    features: z
      .array(z.string().trim().min(1).max(160).meta(m("Feature")))
      .max(30)
      .meta(m("Key features", { itemLabel: "Feature" })),
    specifications: specificationsSchema.meta(m("Specifications", { itemLabel: "Specification" })),
    documentIds: z
      .array(
        z
          .number({ error: "Choose a file" })
          .int()
          .positive()
          .meta(m("Document", { widget: "document" })),
      )
      .max(10)
      .meta(m("Documents", { itemLabel: "Document", help: "Datasheets and brochures (PDF)." })),
    priceDisplay: z.enum(PRICE_DISPLAYS).meta(
      m("Price", {
        optionLabels: { range: "Show a price range", on_request: "Price on request" },
      }),
    ),
    priceMin: price("From (PKR)"),
    priceMax: price("To (PKR)"),
    availability: z.enum(AVAILABILITIES).meta(
      m("Availability", {
        optionLabels: {
          in_stock: "In stock",
          on_order: "On order",
          discontinued: "Discontinued",
        },
      }),
    ),
    ctaMode: z.enum(CTA_MODES).meta(
      m("Buttons", {
        optionLabels: {
          enquiry_and_whatsapp: "Enquiry form + WhatsApp",
          enquiry: "Enquiry form only",
          whatsapp: "WhatsApp only",
          buy_link: "External buy link",
        },
      }),
    ),
    externalUrl: z
      .url({ protocol: /^https?$/ })
      .nullable()
      .meta(m("Buy link URL")),
    relatedProductIds: z
      .array(z.number().int().positive())
      .max(8)
      .meta(m("Related products", { widget: "relation", relation: "products" })),
    featured: z.boolean().meta(m("Featured", { help: "Shown first and on the home page." })),
    sortOrder: z
      .number({ error: "Enter a number" })
      .int()
      .min(0)
      .max(9999)
      .meta(m("Sort order", { help: "Lower numbers come first." })),
  })
  .superRefine((value, ctx) => {
    pricingRule(value, ctx);
    ctaRule(value, ctx);
  });

export type ProductContent = z.infer<typeof productContentSchema>;

export const productEditSchema = z
  .object({
    title: productTitleSchema,
    slug: slugSchema.meta(m("URL slug")),
    status: z.enum(CONTENT_STATUSES),
    scheduledFor: z.string().nullable(),
    content: productContentSchema,
    seo: seoSchema,
  })
  .superRefine(scheduleRule);

/** docs/02 + our rules: a product needs an image and a short description to go live. */
export function productPublishProblems(content: ProductContent): Record<string, string[]> {
  const problems: Record<string, string[]> = {};
  if (content.imageIds.length === 0)
    problems["content.imageIds"] = ["Add at least one image to publish"];
  if (!content.shortDescription.trim())
    problems["content.shortDescription"] = ["Required to publish"];
  return problems;
}

export const categoryNameSchema = z.string().trim().min(1).max(120).meta(m("Category name"));
export const newCategorySchema = z.object({
  title: categoryNameSchema,
  slug: slugSchema.meta(m("URL slug")),
});

export const categoryContentSchema = z.object({
  parentId: z.number().int().positive().nullable(),
  description: z
    .string()
    .trim()
    .max(1000)
    .meta(
      m("Description", {
        widget: "textarea",
        help: "Shown at the top of the category page; also the fallback meta description.",
      }),
    ),
  imageId: mediaIdSchema.nullable().meta(m("Category image", { widget: "image" })),
  sortOrder: z
    .number({ error: "Enter a number" })
    .int()
    .min(0)
    .max(9999)
    .meta(m("Sort order", { help: "Lower numbers come first." })),
});

/** `title` is the category name, so the shared basics/SEO components work unchanged. */
export const categoryEditSchema = z
  .object({
    title: categoryNameSchema,
    slug: slugSchema.meta(m("URL slug")),
    status: z.enum(CONTENT_STATUSES),
    scheduledFor: z.string().nullable(),
    content: categoryContentSchema,
    seo: seoSchema,
  })
  .superRefine(scheduleRule);
