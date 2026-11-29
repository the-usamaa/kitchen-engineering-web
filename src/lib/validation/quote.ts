import { z } from "zod";

import { ENQUIRY_NEEDS } from "@/config/constants";
import { customisationFields } from "./customisation";

/** Pakistani mobile: 03xx xxxxxxx, with an optional +92 / 0092 prefix. Spaces and dashes are ignored. */
export function isPakistaniMobile(value: string): boolean {
  return /^(\+92|0092|0)?3\d{9}$/.test(value.replace(/[\s-]/g, ""));
}

const optionalText = (max: number) => z.string().trim().max(max).optional().default("");
const utmValue = z.string().trim().max(100).optional();

/** Body of the product quote popup (POST /api/enquiries/quote). */
export const quoteRequestSchema = z.object({
  productId: z.number().int().positive(),
  need: z.enum(ENQUIRY_NEEDS),
  name: z.string().trim().min(2, "Please add your name.").max(120),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine(isPakistaniMobile, "Please add a Pakistani mobile number, e.g. 0300 1234567."),
  city: optionalText(80),
  business: optionalText(120),
  message: optionalText(2000),
  ...customisationFields,
  /** Honeypot: hidden from people, so anything in it means a bot. */
  website: z.string().max(200).optional(),
  turnstileToken: z.string().max(4000).optional(),
  referrer: z.string().max(500).optional(),
  utm: z.object({ source: utmValue, medium: utmValue, campaign: utmValue }).optional(),
});
export type QuoteRequest = z.infer<typeof quoteRequestSchema>;
