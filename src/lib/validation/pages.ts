import { z } from "zod";

import { CODED_PAGE_STATUSES, ROUTE_RESERVED_SLUGS } from "@/config/constants";
import { m } from "@/lib/forms/meta";
import { mediaIdSchema, seoSchema, slugSchema } from "./common";
import { scheduleRule } from "./schedule";

export const pageTitleSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .meta(m("Page name", { help: "Used in the dashboard and as the default SEO title." }));

/**
 * Everything the page editor saves: name, URL slug, publish status and the SEO group.
 * Layout and copy are coded (src/components/site/pages/), so there are no content fields.
 */
export const codedPageEditSchema = z
  .object({
    title: pageTitleSchema,
    slug: slugSchema
      .refine(
        (s) => !(ROUTE_RESERVED_SLUGS as readonly string[]).includes(s),
        "This URL is reserved",
      )
      .meta(m("URL slug")),
    status: z.enum(CODED_PAGE_STATUSES),
    // "YYYY-MM-DDTHH:mm" in Pakistan time, from a datetime-local input.
    scheduledFor: z.string().nullable(),
    featuredImageId: mediaIdSchema.nullish().meta(
      m("Featured image", {
        widget: "image",
        help: "Hero and card picture for this page. Leave empty to use the built-in one. 1600×900 or wider.",
      }),
    ),
    seo: seoSchema,
  })
  .superRefine(scheduleRule);

export type CodedPageEditInput = z.infer<typeof codedPageEditSchema>;
