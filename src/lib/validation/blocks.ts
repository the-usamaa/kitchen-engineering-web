import { z } from "zod";

import { ctaSchema, mediaIdListSchema, mediaIdSchema } from "./common";

/** Ordered, typed blocks for generic pages (docs/02). Rich text is sanitized HTML. */

const richText = z.string().max(50_000);
const shortText = z.string().trim().max(200);

const blockBase = { id: z.string().min(1).max(40), heading: shortText.optional() };

export const sectionBlockSchema = z.discriminatedUnion("type", [
  z.object({ ...blockBase, type: z.literal("rich_text"), body: richText }),
  z.object({
    ...blockBase,
    type: z.literal("image_text"),
    body: richText,
    imageId: mediaIdSchema.nullable(),
    imagePosition: z.enum(["left", "right"]).default("right"),
    cta: ctaSchema.optional(),
  }),
  z.object({
    ...blockBase,
    type: z.literal("feature_grid"),
    items: z
      .array(
        z.object({ title: shortText, text: z.string().max(500), iconId: mediaIdSchema.nullish() }),
      )
      .max(12),
  }),
  z.object({
    ...blockBase,
    type: z.literal("cta_banner"),
    text: z.string().max(500).optional(),
    cta: ctaSchema,
  }),
  z.object({
    ...blockBase,
    type: z.literal("faq"),
    items: z.array(z.object({ question: shortText, answer: richText })).max(50),
  }),
  z.object({ ...blockBase, type: z.literal("logo_strip"), logoIds: mediaIdListSchema }),
  z.object({
    ...blockBase,
    type: z.literal("testimonials"),
    items: z
      .array(
        z.object({ quote: z.string().max(1000), author: shortText, role: shortText.optional() }),
      )
      .max(20),
  }),
  z.object({ ...blockBase, type: z.literal("gallery"), imageIds: mediaIdListSchema }),
  z.object({
    ...blockBase,
    type: z.literal("case_study_list"),
    source: z.enum(["featured", "latest", "manual"]).default("featured"),
    caseStudyIds: z.array(z.number().int().positive()).max(12).default([]),
    limit: z.number().int().min(1).max(12).default(3),
  }),
  z.object({
    ...blockBase,
    type: z.literal("product_list"),
    source: z.enum(["featured", "category", "manual"]).default("featured"),
    categoryId: z.number().int().positive().nullish(),
    productIds: z.array(z.number().int().positive()).max(24).default([]),
    limit: z.number().int().min(1).max(24).default(6),
  }),
  z.object({
    ...blockBase,
    type: z.literal("contact_form"),
    intro: z.string().max(500).optional(),
  }),
]);
export type SectionBlock = z.infer<typeof sectionBlockSchema>;

export const sectionsSchema = z.array(sectionBlockSchema).max(40);
export type Sections = z.infer<typeof sectionsSchema>;
