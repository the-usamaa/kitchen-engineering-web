import { z } from "zod";

import type { CodedPageKey } from "@/config/constants";
import { ctaSchema, mediaIdSchema } from "@/lib/validation/common";

/**
 * Named, dashboard-editable fields for each coded page (docs/02 §A).
 *
 * Each field is a Zod schema tagged with `.meta({ label, widget })`. The server
 * validates `pages.fields` with these schemas, and the admin form (Phase 4) walks the
 * same schemas to render inputs — adding a field means editing this file only.
 */

export const FIELD_WIDGETS = [
  "text",
  "textarea",
  "rich_text",
  "url",
  "image",
  "cta",
  "list",
  "boolean",
] as const;
export type FieldWidget = (typeof FIELD_WIDGETS)[number];

export type FieldMeta = { label: string; widget: FieldWidget; help?: string };

const text = (label: string, max = 120, help?: string) =>
  z
    .string()
    .trim()
    .max(max)
    .meta({ label, widget: "text", help } satisfies FieldMeta);

const textarea = (label: string, max = 600, help?: string) =>
  z
    .string()
    .trim()
    .max(max)
    .meta({ label, widget: "textarea", help } satisfies FieldMeta);

const richText = (label: string, help?: string) =>
  z
    .string()
    .max(50_000)
    .meta({ label, widget: "rich_text", help } satisfies FieldMeta);

const image = (label: string, help?: string) =>
  mediaIdSchema.nullable().meta({ label, widget: "image", help } satisfies FieldMeta);

const cta = (label: string) =>
  ctaSchema.nullable().meta({ label, widget: "cta" } satisfies FieldMeta);

const bool = (label: string, help?: string) =>
  z.boolean().meta({ label, widget: "boolean", help } satisfies FieldMeta);

const list = <T extends z.ZodType>(label: string, item: T, max: number, help?: string) =>
  z
    .array(item)
    .max(max)
    .meta({ label, widget: "list", help } satisfies FieldMeta);

const hero = {
  heroHeading: text("Hero heading", 90, "Rendered as the page <h1>."),
  heroSubheading: textarea("Hero subheading", 300),
  heroImageId: image("Hero image", "1600×900 or larger; alt text required."),
};

const ctaBanner = {
  ctaHeading: text("Call-to-action heading", 90),
  ctaText: textarea("Call-to-action text", 300),
  ctaButton: cta("Call-to-action button"),
};

export const pageFieldSchemas = {
  home: z.object({
    ...hero,
    heroPrimaryCta: cta("Hero primary button"),
    heroSecondaryCta: cta("Hero secondary button"),
    introHeading: text("Intro heading"),
    introBody: richText("Intro body"),
    highlights: list(
      "Highlights",
      z.object({ title: text("Title", 60), text: textarea("Text", 240) }),
      6,
      "Short selling points shown under the intro.",
    ),
    categoriesHeading: text("Featured categories heading"),
    productsHeading: text("Featured products heading"),
    caseStudiesHeading: text("Featured case studies heading"),
    ...ctaBanner,
  }),
  about: z.object({
    ...hero,
    storyHeading: text("Story heading"),
    storyBody: richText("Story body"),
    storyImageId: image("Story image"),
    stats: list(
      "Stats",
      z.object({ value: text("Value", 20), label: text("Label", 60) }),
      6,
      'e.g. "500+" / "Kitchens delivered".',
    ),
    values: list("Values", z.object({ title: text("Title", 60), text: textarea("Text", 240) }), 6),
    ...ctaBanner,
  }),
  b2b: z.object({
    ...hero,
    servicesHeading: text("Services heading"),
    services: list(
      "Services",
      z.object({
        title: text("Title", 60),
        text: textarea("Text", 300),
        imageId: image("Icon or image"),
      }),
      9,
    ),
    processHeading: text("Process heading"),
    processSteps: list(
      "Process steps",
      z.object({ title: text("Title", 60), text: textarea("Text", 300) }),
      8,
    ),
    sectorsHeading: text("Sectors heading"),
    sectors: list("Sectors served", text("Sector", 60), 12),
    formHeading: text("Enquiry form heading"),
    formIntro: textarea("Enquiry form intro", 300),
  }),
  contact: z.object({
    heroHeading: hero.heroHeading,
    introText: textarea("Intro text"),
    formHeading: text("Form heading"),
    formIntro: textarea("Form intro", 300),
    showMap: bool("Show map", "Uses the map embed URL from Settings → Contact."),
    showOpeningHours: bool("Show opening hours"),
    privacyNotice: textarea("Privacy notice under the form", 400),
  }),
  faqs: z.object({
    heroHeading: hero.heroHeading,
    introText: textarea("Intro text"),
    items: list(
      "FAQ items",
      z.object({
        question: text("Question", 200),
        answer: richText("Answer"),
        category: text("Category", 60),
      }),
      100,
      "Emitted as FAQPage structured data.",
    ),
    contactPrompt: textarea("Prompt shown below the FAQs", 300),
    contactCta: cta("Contact button"),
  }),
} satisfies Record<CodedPageKey, z.ZodObject>;

export type PageFields<K extends CodedPageKey> = z.infer<(typeof pageFieldSchemas)[K]>;

export const CODED_PAGE_ROUTES: Record<CodedPageKey, { label: string; path: string }> = {
  home: { label: "Home", path: "/" },
  about: { label: "About", path: "/about" },
  b2b: { label: "B2B", path: "/b2b" },
  contact: { label: "Contact", path: "/contact" },
  faqs: { label: "FAQs", path: "/faqs" },
};
