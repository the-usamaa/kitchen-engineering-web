import { z } from "zod";

import { CONTENT_STATUSES } from "@/config/constants";
import { m } from "@/lib/forms/meta";
import { mediaIdSchema, seoSchema, slugSchema } from "./common";
import { scheduleRule } from "./schedule";

export const blogTitleSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .meta(m("Title", { help: "Also the default SEO title and the page's H1." }));
export const blogSlugSchema = slugSchema.meta(m("URL slug"));

export const newBlogPostSchema = z.object({ title: blogTitleSchema, slug: blogSlugSchema });

/** The editable content of a blog post, excluding title/slug/status/SEO. */
export const blogPostContentSchema = z.object({
  excerpt: z
    .string()
    .trim()
    .max(300)
    .meta(
      m("Excerpt", {
        widget: "textarea",
        help: "1–2 sentences for cards; also the fallback meta description.",
      }),
    ),
  featuredImageId: mediaIdSchema.nullable().meta(
    m("Featured image", {
      widget: "image",
      help: "Required to publish. Shown on cards, at the top of the post and as the share image fallback.",
    }),
  ),
  body: z
    .string()
    .max(50_000)
    .meta(
      m("Body", {
        widget: "rich_text",
        help: "Use headings (H2, H3) for each section; they become the post's contents list.",
      }),
    ),
  category: z
    .string()
    .trim()
    .max(60)
    .meta(m("Category", { placeholder: "Ventilation, Planning, Maintenance…" })),
  tags: z
    .array(z.string().trim().min(1).max(40).meta(m("Tag")))
    .max(10)
    .meta(m("Tags", { itemLabel: "Tag" })),
  authorName: z
    .string()
    .trim()
    .max(120)
    .meta(m("Author name", { placeholder: "Kitchen Engineering team" })),
  relatedPostIds: z
    .array(z.number().int().positive())
    .max(3)
    .meta(m("Related posts", { widget: "relation", relation: "blogPosts" })),
  featured: z.boolean().meta(m("Featured", { help: "Shown first on the blog page." })),
});

export const blogPostEditSchema = z
  .object({
    title: blogTitleSchema,
    slug: blogSlugSchema,
    status: z.enum(CONTENT_STATUSES),
    scheduledFor: z.string().nullable(),
    content: blogPostContentSchema,
    seo: seoSchema,
  })
  .superRefine(scheduleRule);

export type BlogPostEditInput = z.infer<typeof blogPostEditSchema>;

const hasText = (html: string) => html.replace(/<[^>]*>/g, "").trim().length > 0;

/** Publish requires an excerpt, a featured image and a body. */
export function blogPostPublishProblems(
  content: z.infer<typeof blogPostContentSchema>,
): Record<string, string[]> {
  const problems: Record<string, string[]> = {};
  if (!content.excerpt.trim()) problems["content.excerpt"] = ["Required to publish"];
  if (!content.featuredImageId) problems["content.featuredImageId"] = ["Required to publish"];
  if (!hasText(content.body)) problems["content.body"] = ["Required to publish"];
  return problems;
}
