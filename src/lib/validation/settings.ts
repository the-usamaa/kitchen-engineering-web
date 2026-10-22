import { z } from "zod";

import { ctaSchema, linkUrlSchema, mediaIdSchema } from "./common";

/**
 * Settings are stored one row per key (docs/01). Each key has its own schema so the
 * dashboard can edit and validate sections independently.
 */

const navItemSchema = z.object({ label: z.string().trim().min(1).max(40), url: linkUrlSchema });

export const settingsSchemas = {
  general: z.object({
    siteName: z.string().trim().min(1).max(60),
    tagline: z.string().trim().max(120),
    // "%s" is replaced by the page title (docs/03 fallback: "{title} | {site name}").
    titleTemplate: z.string().trim().max(60).includes("%s"),
    logoLightId: mediaIdSchema.nullable(),
    logoDarkId: mediaIdSchema.nullable(),
    faviconId: mediaIdSchema.nullable(),
  }),
  contact: z.object({
    email: z.email(),
    phone: z.string().trim().max(30),
    whatsappNumber: z
      .string()
      .trim()
      .regex(/^\d{10,15}$/, "Digits only, with country code (e.g. 923001234567)"),
    addressLines: z.array(z.string().trim().max(120)).max(5),
    city: z.string().trim().max(60),
    country: z.string().trim().max(60),
    mapEmbedUrl: z.url({ protocol: /^https$/ }).nullable(),
    openingHours: z
      .array(z.object({ days: z.string().trim().max(40), hours: z.string().trim().max(40) }))
      .max(7),
  }),
  whatsapp: z.object({
    // Placeholders: {title} (page or product name) and {url} (absolute page URL).
    messageTemplate: z.string().trim().min(1).max(300),
  }),
  social: z.object({
    links: z
      .array(
        z.object({
          network: z.enum(["facebook", "instagram", "linkedin", "youtube", "tiktok", "x"]),
          url: z.url({ protocol: /^https$/ }),
        }),
      )
      .max(10),
  }),
  navigation: z.object({
    header: z.array(navItemSchema).max(10),
    headerCta: ctaSchema.nullable(),
    footerGroups: z
      .array(
        z.object({ heading: z.string().trim().max(40), items: z.array(navItemSchema).max(10) }),
      )
      .max(5),
  }),
  seoDefaults: z.object({
    defaultDescription: z.string().trim().max(160),
    defaultOgImageId: mediaIdSchema.nullable(),
  }),
  analytics: z.object({
    ga4MeasurementId: z
      .string()
      .trim()
      .regex(/^(G-[A-Z0-9]+)?$/, "Format G-XXXXXXX"),
    gscVerification: z.string().trim().max(100),
    bingVerification: z.string().trim().max(100),
    clarityProjectId: z.string().trim().max(30),
  }),
  cookieBanner: z.object({
    enabled: z.boolean(),
    text: z.string().trim().max(500),
    acceptLabel: z.string().trim().max(30),
    declineLabel: z.string().trim().max(30),
  }),
  robots: z.object({
    // Production-only switch; NEXT_PUBLIC_NOINDEX still forces noindex on staging.
    allowIndexing: z.boolean(),
  }),
} as const;

export type SettingsKey = keyof typeof settingsSchemas;
export type SettingsValue<K extends SettingsKey> = z.infer<(typeof settingsSchemas)[K]>;
export const SETTINGS_KEYS = Object.keys(settingsSchemas) as SettingsKey[];
