import { z } from "zod";

import { CONTENT_STATUSES } from "@/config/constants";
import { parseVideoUrl } from "@/lib/content/video";
import { m } from "@/lib/forms/meta";
import { mediaIdSchema, seoSchema, slugSchema } from "./common";
import { scheduleRule } from "./schedule";

export const metricSchema = z.object({
  value: z
    .string()
    .trim()
    .min(1)
    .max(30)
    .meta(m("Value", { placeholder: "+142%" })),
  label: z
    .string()
    .trim()
    .min(1)
    .max(60)
    .meta(m("Label", { placeholder: "More covers per day" })),
  note: z.string().trim().max(120).optional().meta(m("Note")),
});
export type Metric = z.infer<typeof metricSchema>;

export const chapterSchema = z.object({
  line: z
    .string()
    .trim()
    .min(1)
    .max(60)
    .meta(m("One line", { placeholder: "Drawn first, then welded." })),
  imageId: mediaIdSchema.meta(m("Photo", { widget: "image" })),
  heading: z
    .string()
    .trim()
    .max(120)
    .optional()
    .meta(
      m("Heading", {
        placeholder: "The challenge: a 120-seat restaurant kitchen that could not close",
        help: "Shown as the section title (H2) above that part of the story. Work in what people search for: the kitchen type and the city.",
      }),
    ),
});
export type Chapter = z.infer<typeof chapterSchema>;
export const MAX_CHAPTERS = 4;
export const chaptersSchema = z.array(chapterSchema).max(MAX_CHAPTERS);

export const metricsSchema = z.array(metricSchema).max(8);
export const tagsSchema = z.array(z.string().trim().min(1).max(40)).max(20);

const image = (label: string, help?: string) =>
  mediaIdSchema.nullable().meta(m(label, { widget: "image", help }));
const richText = (label: string) =>
  z
    .string()
    .max(50_000)
    .meta(m(label, { widget: "rich_text" }));

export const caseStudyTitleSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .meta(m("Title", { help: "Also the default SEO title." }));
export const caseStudySlugSchema = slugSchema.meta(m("URL slug"));

export const newCaseStudySchema = z.object({
  title: caseStudyTitleSchema,
  slug: caseStudySlugSchema,
});

/** The editable content of a case study (docs/02), excluding title/slug/status/SEO. */
export const caseStudyContentSchema = z.object({
  summary: z
    .string()
    .trim()
    .max(300)
    .meta(
      m("Summary", {
        widget: "textarea",
        help: "1–2 sentences for cards; also the fallback meta description.",
      }),
    ),
  clientName: z.string().trim().max(120).meta(m("Client name")),
  clientLogoId: image("Client logo"),
  industry: z
    .string()
    .trim()
    .max(80)
    .meta(m("Industry", { placeholder: "Café, Bakery, Hotel…" })),
  location: z
    .string()
    .trim()
    .max(80)
    .meta(m("Location", { placeholder: "Karachi" })),
  projectDate: z
    .string()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/, "Use a valid date")
    .meta(m("Project date", { widget: "date" })),
  duration: z
    .string()
    .trim()
    .max(60)
    .meta(m("Duration", { placeholder: "6 weeks" })),
  featuredImageId: image(
    "Featured image",
    "Required to publish. Used on cards and as the share image fallback.",
  ),
  challenge: richText("Challenge"),
  solution: richText("Solution"),
  results: richText("Results"),
  metrics: metricsSchema.meta(
    m("Key results", { itemLabel: "Metric", help: "Short numbers that sell the result." }),
  ),
  servicesProvided: z
    .array(z.string().trim().min(1).max(40).meta(m("Service")))
    .max(20)
    .meta(m("Services provided", { itemLabel: "Service" })),
  chapters: chaptersSchema.meta(
    m("Story photos", {
      itemLabel: "Photo",
      help: `Up to ${MAX_CHAPTERS} big photos, each with a heading, one short line, and the matching text (Challenge, Solution, Results) beside it.`,
    }),
  ),
  beforeImageId: image("Before photo", "Optional. Shown with the After photo as a slider."),
  afterImageId: image("After photo"),
  galleryIds: z
    .array(
      z
        .number({ error: "Choose an image" })
        .int()
        .positive()
        .meta(m("Image", { widget: "image" })),
    )
    .max(30)
    .meta(m("Gallery", { itemLabel: "Image" })),
  testimonialQuote: z
    .string()
    .trim()
    .max(1000)
    .meta(m("Testimonial quote", { widget: "textarea" })),
  testimonialAuthor: z.string().trim().max(120).meta(m("Testimonial author")),
  testimonialRole: z.string().trim().max(120).meta(m("Author's role")),
  testimonialVideoUrl: z
    .string()
    .trim()
    .max(300)
    .refine((v) => v === "" || parseVideoUrl(v) !== null, {
      message: "Use a YouTube or Vimeo link, or a direct https link to an .mp4 file",
    })
    .meta(
      m("Testimonial video link", {
        placeholder: "https://www.youtube.com/watch?v=…",
        help: "Optional. With a link the testimonial shows as a video, and the quote above sits beside it as text.",
      }),
    ),
  testimonialImageId: image(
    "Testimonial photo",
    "Optional. Cover frame for the video, or a portrait of the person quoted.",
  ),
  relatedCaseStudyIds: z
    .array(z.number().int().positive())
    .max(6)
    .meta(m("Related case studies", { widget: "relation", relation: "caseStudies" })),
  featured: z.boolean().meta(m("Featured", { help: "Shown first in lists and on the home page." })),
  sortOrder: z
    .number({ error: "Enter a number" })
    .int()
    .min(0)
    .max(9999)
    .meta(m("Sort order", { help: "Lower numbers come first." })),
});

export const caseStudyEditSchema = z
  .object({
    title: caseStudyTitleSchema,
    slug: caseStudySlugSchema,
    status: z.enum(CONTENT_STATUSES),
    scheduledFor: z.string().nullable(),
    content: caseStudyContentSchema,
    seo: seoSchema,
  })
  .superRefine(scheduleRule);

export type CaseStudyEditInput = z.infer<typeof caseStudyEditSchema>;

const hasText = (html: string) => html.replace(/<[^>]*>/g, "").trim().length > 0;

/** docs/02: publish requires a summary, a featured image, and at least one story photo or section. */
export function caseStudyPublishProblems(
  content: z.infer<typeof caseStudyContentSchema>,
): Record<string, string[]> {
  const problems: Record<string, string[]> = {};
  if (!content.summary.trim()) problems["content.summary"] = ["Required to publish"];
  if (!content.featuredImageId) problems["content.featuredImageId"] = ["Required to publish"];
  if (
    content.chapters.length === 0 &&
    ![content.challenge, content.solution, content.results].some(hasText)
  ) {
    problems["content.chapters"] = [
      "Add a story photo, or fill in Challenge, Solution or Results, to publish",
    ];
  }
  if (Boolean(content.beforeImageId) !== Boolean(content.afterImageId)) {
    problems[content.beforeImageId ? "content.afterImageId" : "content.beforeImageId"] = [
      "Add both Before and After photos, or neither",
    ];
  }
  return problems;
}
