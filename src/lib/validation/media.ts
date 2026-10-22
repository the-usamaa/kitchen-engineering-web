import { z } from "zod";

import { m } from "@/lib/forms/meta";

export const mediaTextSchema = z.object({
  altText: z
    .string()
    .trim()
    .max(200)
    .meta(
      m("Alt text", {
        help: "Describe what the image shows, for screen readers and search engines. Required before content using it is published.",
      }),
    ),
  caption: z
    .string()
    .trim()
    .max(300)
    .meta(m("Caption", { widget: "textarea" })),
});
