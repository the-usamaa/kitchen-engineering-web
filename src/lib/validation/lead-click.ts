import { z } from "zod";

import { LEAD_EVENT_TYPES } from "@/config/constants";

const utmValue = z.string().trim().max(100).optional();

/** Body of the public click beacon. Only a site path is accepted, never a full URL. */
export const leadClickSchema = z.object({
  type: z.enum(LEAD_EVENT_TYPES),
  path: z
    .string()
    .max(300)
    .refine(
      (p) => p.startsWith("/") && !p.startsWith("//") && !p.includes("\\"),
      "Must be a site path",
    ),
  productId: z.number().int().positive().optional(),
  referrer: z.string().max(500).optional(),
  utm: z.object({ source: utmValue, medium: utmValue, campaign: utmValue }).optional(),
});

/** Keeps only origin + path of a referrer: query strings can carry tokens or emails. */
export function cleanReferrer(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return /^https?:$/.test(url.protocol) ? `${url.origin}${url.pathname}`.slice(0, 300) : null;
  } catch {
    return null;
  }
}
