import { z } from "zod";

import { ENQUIRY_SERVICES } from "@/config/constants";
import { isPakistaniMobile } from "./quote";

const optionalText = (max: number) => z.string().trim().max(max).optional().default("");
const utmValue = z.string().trim().max(100).optional();

/**
 * Body of the Contact page form and the kitchen-setup brief (POST /api/enquiries/contact).
 * `kind` picks the enquiry type: general (Contact page) or b2b (kitchen setup).
 */
export const contactRequestSchema = z
  .object({
    kind: z.enum(["general", "b2b"]),
    services: z
      .array(z.enum(ENQUIRY_SERVICES))
      .min(1, "Pick at least one service.")
      .max(ENQUIRY_SERVICES.length),
    name: z.string().trim().min(2, "Your name, please.").max(120),
    phone: z
      .string()
      .trim()
      .max(30)
      .refine(isPakistaniMobile, "Please add a Pakistani mobile number, e.g. 0300 1234567."),
    email: z
      .string()
      .trim()
      .max(254)
      .optional()
      .default("")
      .refine((v) => v === "" || z.email().safeParse(v).success, "That email doesn't look right."),
    city: optionalText(80),
    business: optionalText(120),
    message: z.string().trim().min(1, "Tell us a little about it.").max(2000),
    /** Sent by the Contact and service-page forms, which must collect a valid email and a city. */
    fullContact: z.boolean().optional(),
    /** Honeypot: hidden from people, so anything in it means a bot. */
    website: z.string().max(200).optional(),
    turnstileToken: z.string().max(4000).optional(),
    referrer: z.string().max(500).optional(),
    utm: z.object({ source: utmValue, medium: utmValue, campaign: utmValue }).optional(),
  })
  .superRefine((v, ctx) => {
    if (!v.fullContact) return;
    if (!v.email) ctx.addIssue({ code: "custom", path: ["email"], message: "Your email, please." });
    if (!v.city) ctx.addIssue({ code: "custom", path: ["city"], message: "Your city, please." });
  });
export type ContactRequest = z.infer<typeof contactRequestSchema>;
