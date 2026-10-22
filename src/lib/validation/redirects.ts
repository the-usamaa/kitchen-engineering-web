import { z } from "zod";

import { normalizeRedirectPath } from "@/lib/content/redirect-path";
import { m } from "@/lib/forms/meta";

export const REDIRECT_STATUS_LABELS = {
  "301": "301 — moved permanently (normal)",
  "302": "302 — temporary",
} as const;

const pathField = (kind: "from" | "to") =>
  z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      const result = normalizeRedirectPath(value, kind);
      if (!result.ok) ctx.addIssue({ code: "custom", message: result.error });
    });

/** Paths are checked here and normalised in the action with normalizeRedirectPath. */
export const redirectSchema = z.object({
  fromPath: pathField("from").meta(
    m("Old path", {
      placeholder: "/old-page",
      help: "The address people or Google still use. A full old-site URL is fine; it's reduced to its path.",
    }),
  ),
  toPath: pathField("to").meta(
    m("New path", {
      placeholder: "/products/deck-ovens",
      help: "A page on this site. If it redirects too, the final page is used so there are no chains.",
    }),
  ),
  statusCode: z.enum(["301", "302"]).meta(m("Type", { optionLabels: REDIRECT_STATUS_LABELS })),
});

/** The import screen has its own form (it lists every bad row), so no form metadata. */
export const redirectImportSchema = z.object({
  rows: z
    .string()
    .trim()
    .min(1, "Paste at least one row")
    .max(500_000, "This is too much to import at once"),
});
