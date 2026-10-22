import { z } from "zod";

import type { SectionBlockType } from "@/config/constants";
import { m } from "@/lib/forms/meta";
import { ctaSchema, mediaIdSchema } from "./common";

/**
 * Ordered, typed blocks for generic pages (docs/02). Each block's fields carry form
 * metadata, so the block editor generates its inputs; rich text is sanitized HTML.
 */

const richText = (label: string) =>
  z
    .string()
    .max(50_000)
    .meta(m(label, { widget: "rich_text" }));
const text = (label: string, max = 200) => z.string().trim().max(max).meta(m(label));
const textarea = (label: string, max = 500) =>
  z
    .string()
    .trim()
    .max(max)
    .meta(m(label, { widget: "textarea" }));
const imageList = (label: string, itemLabel: string, max = 50) =>
  z
    .array(
      z
        .number({ error: "Choose an image" })
        .int()
        .positive()
        .meta(m(itemLabel, { widget: "image" })),
    )
    .max(max)
    .meta(m(label, { itemLabel }));

const blockBase = {
  // Stable per-block id, generated in the editor; used as the React key and anchor.
  id: z.string().min(1).max(40),
  heading: text("Section heading").optional(),
};

const blocks = {
  rich_text: z.object({ ...blockBase, type: z.literal("rich_text"), body: richText("Text") }),
  image_text: z.object({
    ...blockBase,
    type: z.literal("image_text"),
    body: richText("Text"),
    imageId: mediaIdSchema.nullable().meta(m("Image", { widget: "image" })),
    imagePosition: z
      .enum(["left", "right"])
      .default("right")
      .meta(
        m("Image position", { optionLabels: { left: "Left of text", right: "Right of text" } }),
      ),
    cta: ctaSchema.nullable().default(null).meta(m("Button")),
  }),
  feature_grid: z.object({
    ...blockBase,
    type: z.literal("feature_grid"),
    items: z
      .array(
        z.object({
          title: text("Title"),
          text: textarea("Text"),
          iconId: mediaIdSchema.nullish().meta(m("Icon", { widget: "image" })),
        }),
      )
      .max(12)
      .meta(m("Features", { itemLabel: "Feature" })),
  }),
  cta_banner: z.object({
    ...blockBase,
    type: z.literal("cta_banner"),
    text: textarea("Text").optional(),
    cta: ctaSchema.meta(m("Button")),
  }),
  faq: z.object({
    ...blockBase,
    type: z.literal("faq"),
    items: z
      .array(z.object({ question: text("Question"), answer: richText("Answer") }))
      .max(50)
      .meta(m("Questions", { itemLabel: "Question", help: "Emitted as FAQPage structured data." })),
  }),
  logo_strip: z.object({
    ...blockBase,
    type: z.literal("logo_strip"),
    logoIds: imageList("Logos", "Logo", 30),
  }),
  testimonials: z.object({
    ...blockBase,
    type: z.literal("testimonials"),
    items: z
      .array(
        z.object({
          quote: textarea("Quote", 1000),
          author: text("Name"),
          role: text("Role or company").optional(),
        }),
      )
      .max(20)
      .meta(m("Testimonials", { itemLabel: "Testimonial" })),
  }),
  gallery: z.object({
    ...blockBase,
    type: z.literal("gallery"),
    imageIds: imageList("Images", "Image"),
  }),
  case_study_list: z.object({
    ...blockBase,
    type: z.literal("case_study_list"),
    source: z
      .enum(["featured", "latest", "manual"])
      .default("featured")
      .meta(
        m("Show", {
          optionLabels: {
            featured: "Featured case studies",
            latest: "Latest case studies",
            manual: "Chosen below",
          },
        }),
      ),
    caseStudyIds: z
      .array(z.number().int().positive())
      .max(12)
      .default([])
      .meta(
        m("Case studies", {
          widget: "relation",
          relation: "caseStudies",
          help: "Used when Show is “Chosen below”.",
        }),
      ),
    limit: z.number().int().min(1).max(12).default(3).meta(m("How many")),
  }),
  product_list: z.object({
    ...blockBase,
    type: z.literal("product_list"),
    source: z
      .enum(["featured", "category", "manual"])
      .default("featured")
      .meta(
        m("Show", {
          optionLabels: {
            featured: "Featured products",
            category: "Products in a category",
            manual: "Chosen below",
          },
        }),
      ),
    categoryId: z
      .number()
      .int()
      .positive()
      .nullish()
      .meta(
        m("Category", {
          widget: "relation",
          relation: "categories",
          help: "Used when Show is “Products in a category”.",
        }),
      ),
    productIds: z
      .array(z.number().int().positive())
      .max(24)
      .default([])
      .meta(
        m("Products", {
          widget: "relation",
          relation: "products",
          help: "Used when Show is “Chosen below”.",
        }),
      ),
    limit: z.number().int().min(1).max(24).default(6).meta(m("How many")),
  }),
  contact_form: z.object({
    ...blockBase,
    type: z.literal("contact_form"),
    intro: textarea("Intro text").optional(),
  }),
} satisfies Record<SectionBlockType, z.ZodObject>;

export const BLOCK_SCHEMAS = blocks;

/** Labels and descriptions for the "Add section" menu, in menu order. */
export const BLOCK_CATALOGUE: { type: SectionBlockType; label: string; description: string }[] = [
  { type: "rich_text", label: "Text", description: "Headings, paragraphs, lists and links." },
  {
    type: "image_text",
    label: "Image + text",
    description: "An image beside text, with an optional button.",
  },
  {
    type: "feature_grid",
    label: "Feature grid",
    description: "Short features or services in a grid.",
  },
  {
    type: "cta_banner",
    label: "Call to action",
    description: "A highlighted banner with a button.",
  },
  { type: "faq", label: "FAQ", description: "Questions and answers (adds FAQ rich results)." },
  { type: "testimonials", label: "Testimonials", description: "Client quotes." },
  { type: "logo_strip", label: "Logo strip", description: "A row of client or brand logos." },
  { type: "gallery", label: "Gallery", description: "A grid of images." },
  {
    type: "case_study_list",
    label: "Case studies",
    description: "Featured, latest or chosen case studies.",
  },
  {
    type: "product_list",
    label: "Products",
    description: "Featured products, a category, or chosen products.",
  },
  { type: "contact_form", label: "Contact form", description: "The enquiry form." },
];

export const sectionBlockSchema = z.discriminatedUnion("type", [
  blocks.rich_text,
  blocks.image_text,
  blocks.feature_grid,
  blocks.cta_banner,
  blocks.faq,
  blocks.logo_strip,
  blocks.testimonials,
  blocks.gallery,
  blocks.case_study_list,
  blocks.product_list,
  blocks.contact_form,
]);
export type SectionBlock = z.infer<typeof sectionBlockSchema>;

export const sectionsSchema = z.array(sectionBlockSchema).max(40);
export type Sections = z.infer<typeof sectionsSchema>;

export const isBlockType = (value: unknown): value is SectionBlockType =>
  typeof value === "string" && value in blocks;
