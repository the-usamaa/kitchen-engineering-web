import { z } from "zod";

import { m } from "@/lib/forms/meta";
import { parseVideoUrl } from "@/lib/content/video";
import { mediaIdSchema } from "./common";

export const testimonialSchema = z.object({
  quote: z
    .string()
    .trim()
    .min(10, "Write at least a sentence")
    .max(400)
    .meta(
      m("Quote", {
        widget: "textarea",
        help: "What the client said, in their words. Two sentences at most reads best on the card.",
      }),
    ),
  name: z.string().trim().min(1, "Enter a name").max(120).meta(m("Name")),
  role: z
    .string()
    .trim()
    .max(160)
    .meta(
      m("Role and business", {
        placeholder: "Owner, Cafe Rio · Karachi",
        help: "Shown under the name.",
      }),
    ),
  videoUrl: z
    .string()
    .trim()
    .max(300)
    .refine((v) => v === "" || parseVideoUrl(v) !== null, {
      message: "Use a YouTube or Vimeo link, or a link to an .mp4 file",
    })
    .meta(
      m("Reel video link", {
        placeholder: "https://www.youtube.com/shorts/…",
        help: "Optional. With a link the testimonial shows as a vertical video card (reel) that plays on tap, and the quote sits over it. Upload the clip to YouTube or Vimeo, or paste a direct .mp4 link.",
      }),
    ),
  imageId: mediaIdSchema.nullable().meta(
    m("Photo", {
      widget: "image",
      help: "Optional. For a text card, a square portrait (or initials if empty). For a video card, the cover frame shown before it plays, ideally vertical 9:16.",
    }),
  ),
  active: z.boolean().meta(
    m("Show on the website", {
      help: "Untick to hide this one without deleting it.",
    }),
  ),
  sortOrder: z
    .number()
    .int()
    .min(0)
    .max(9999)
    .meta(m("Order", { help: "Lowest number first." })),
});

export type TestimonialInput = z.infer<typeof testimonialSchema>;
