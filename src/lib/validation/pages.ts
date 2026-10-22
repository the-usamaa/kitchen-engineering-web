import { z } from "zod";

import { CODED_PAGE_STATUSES, ROUTE_RESERVED_SLUGS, type CodedPageKey } from "@/config/constants";
import { pageFieldSchemas } from "@/config/page-fields";
import { m } from "@/lib/forms/meta";
import { pktInputToDate } from "@/lib/utils/datetime";
import { seoSchema, slugSchema } from "./common";

const scheduleRule = (
  value: { status: string; scheduledFor: string | null },
  ctx: z.RefinementCtx,
) => {
  if (value.status !== "scheduled") return;
  const when = pktInputToDate(value.scheduledFor);
  if (!when) {
    ctx.addIssue({
      code: "custom",
      path: ["scheduledFor"],
      message: "Choose a publish date and time",
    });
  } else if (when.getTime() <= Date.now()) {
    ctx.addIssue({ code: "custom", path: ["scheduledFor"], message: "Must be in the future" });
  }
};

export const pageTitleSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .meta(m("Page name", { help: "Used in the dashboard and as the default SEO title." }));

/** Everything the coded-page editor saves: page meta, named fields and the SEO group. */
export function codedPageEditSchema<K extends CodedPageKey>(key: K) {
  return z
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
      fields: pageFieldSchemas[key],
      seo: seoSchema,
    })
    .superRefine(scheduleRule);
}

export type CodedPageEditInput = z.infer<ReturnType<typeof codedPageEditSchema>>;
