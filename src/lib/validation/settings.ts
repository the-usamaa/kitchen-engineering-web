import { z } from "zod";

import { m } from "@/lib/forms/meta";
import { ctaSchema, linkUrlSchema, mediaIdSchema } from "./common";

/**
 * Settings are stored one row per key (docs/01). Each key has its own schema so the
 * dashboard can edit and validate sections independently. `.meta()` drives the
 * generated dashboard form (src/lib/forms).
 */

const image = (label: string, help?: string) =>
  mediaIdSchema.nullable().meta(m(label, { widget: "image", help }));

const navItemSchema = z.object({
  label: z.string().trim().min(1).max(40).meta(m("Label")),
  url: linkUrlSchema.meta(m("Link", { help: "A site path like /products, or a full URL." })),
});

export const settingsSchemas = {
  general: z.object({
    siteName: z.string().trim().min(1).max(60).meta(m("Site name")),
    tagline: z.string().trim().max(120).meta(m("Tagline")),
    titleTemplate: z
      .string()
      .trim()
      .max(60)
      .includes("%s", { message: "Must include %s where the page title goes" })
      .meta(
        m("Page title template", {
          help: '"%s" is replaced by each page\'s title, e.g. "%s | Kitchen Engineering".',
        }),
      ),
    logoLightId: image("Logo (for light backgrounds)"),
    logoDarkId: image("Logo (for dark backgrounds)"),
    faviconId: image("Favicon", "Square PNG, at least 512×512."),
  }),
  contact: z.object({
    email: z.email().meta(m("Enquiry email", { help: "Shown on the site and used for replies." })),
    phone: z
      .string()
      .trim()
      .max(30)
      .meta(m("Phone", { widget: "tel" })),
    whatsappNumber: z
      .string()
      .trim()
      .regex(/^\d{10,15}$/, "Digits only, with country code (e.g. 923001234567)")
      .meta(m("WhatsApp number", { widget: "tel", placeholder: "923001234567" })),
    addressLines: z
      .array(z.string().trim().max(120).meta(m("Address line")))
      .max(5)
      .meta(m("Address", { itemLabel: "Line" })),
    city: z.string().trim().max(60).meta(m("City")),
    country: z.string().trim().max(60).meta(m("Country")),
    mapEmbedUrl: z
      .url({ protocol: /^https$/ })
      .nullable()
      .meta(
        m("Google Maps embed URL", {
          help: 'Google Maps → Share → Embed a map → copy the src="…" link only.',
        }),
      ),
    openingHours: z
      .array(
        z.object({
          days: z.string().trim().max(40).meta(m("Days")),
          hours: z.string().trim().max(40).meta(m("Hours")),
        }),
      )
      .max(7)
      .meta(m("Opening hours", { itemLabel: "Row" })),
  }),
  whatsapp: z.object({
    messageTemplate: z
      .string()
      .trim()
      .min(1)
      .max(300)
      .meta(
        m("Prefilled WhatsApp message", {
          widget: "textarea",
          help: "{title} becomes the equipment or page name and {url} its link, so you can see where each chat came from.",
        }),
      ),
  }),
  social: z.object({
    links: z
      .array(
        z.object({
          network: z.enum(["facebook", "instagram", "linkedin", "youtube", "tiktok", "x"]).meta(
            m("Network", {
              optionLabels: {
                facebook: "Facebook",
                instagram: "Instagram",
                linkedin: "LinkedIn",
                youtube: "YouTube",
                tiktok: "TikTok",
                x: "X (Twitter)",
              },
            }),
          ),
          url: z.url({ protocol: /^https$/ }).meta(m("Profile URL")),
        }),
      )
      .max(10)
      .meta(m("Social profiles", { itemLabel: "Profile" })),
  }),
  navigation: z.object({
    header: z
      .array(navItemSchema)
      .max(10)
      .meta(m("Header menu", { itemLabel: "Link" })),
    headerCta: ctaSchema.nullable().meta(m("Header button")),
    footerGroups: z
      .array(
        z.object({
          heading: z.string().trim().max(40).meta(m("Column heading")),
          items: z
            .array(navItemSchema)
            .max(10)
            .meta(m("Links", { itemLabel: "Link" })),
        }),
      )
      .max(5)
      .meta(m("Footer columns", { itemLabel: "Column" })),
  }),
  listings: z.object({
    productsHeading: z
      .string()
      .trim()
      .max(90)
      .meta(m("Catalogue heading", { help: "The <h1> of /products." })),
    productsIntro: z
      .string()
      .trim()
      .max(600)
      .meta(m("Catalogue intro", { widget: "textarea" })),
    productsSeoDescription: z
      .string()
      .trim()
      .max(160)
      .meta(m("Catalogue meta description", { widget: "textarea" })),
    caseStudiesHeading: z
      .string()
      .trim()
      .max(90)
      .meta(m("Case studies heading", { help: "The <h1> of /case-studies." })),
    caseStudiesIntro: z
      .string()
      .trim()
      .max(600)
      .meta(m("Case studies intro", { widget: "textarea" })),
    caseStudiesSeoDescription: z
      .string()
      .trim()
      .max(160)
      .meta(m("Case studies meta description", { widget: "textarea" })),
  }),
  testimonials: z.object({
    enabled: z.boolean().meta(
      m("Show the testimonials section on the home page", {
        help: "Untick to hide the whole section, for example until real client quotes are in. Entries are kept.",
      }),
    ),
    heading: z.string().trim().max(80).meta(m("Section heading")),
  }),
  seoDefaults: z.object({
    defaultDescription: z
      .string()
      .trim()
      .max(160)
      .meta(
        m("Default meta description", {
          widget: "textarea",
          help: "Used when a page has no description of its own. Aim for 120–155 characters.",
        }),
      ),
    defaultOgImageId: image("Default social share image", "1200×630, used when a page has none."),
  }),
  analytics: z.object({
    ga4MeasurementId: z
      .string()
      .trim()
      .regex(/^(G-[A-Z0-9]+)?$/, "Format G-XXXXXXX")
      .meta(m("Google Analytics 4 measurement ID", { placeholder: "G-XXXXXXXXXX" })),
    gscVerification: z
      .string()
      .trim()
      .max(100)
      .meta(
        m("Google Search Console verification", {
          help: "The content value of the HTML tag verification method.",
        }),
      ),
    bingVerification: z.string().trim().max(100).meta(m("Bing Webmaster verification")),
    clarityProjectId: z.string().trim().max(30).meta(m("Microsoft Clarity project ID")),
  }),
  cookieBanner: z.object({
    enabled: z.boolean().meta(m("Show cookie banner")),
    text: z
      .string()
      .trim()
      .max(500)
      .meta(m("Banner text", { widget: "textarea" })),
    acceptLabel: z.string().trim().max(30).meta(m("Accept button label")),
    declineLabel: z.string().trim().max(30).meta(m("Decline button label")),
  }),
  maintenance: z.object({
    enabled: z.boolean().meta(
      m("Show the maintenance page to visitors", {
        help: "Visitors see the maintenance or coming-soon page instead of the site. Signed-in admins and editors still see the whole site, with a reminder bar. Search engines are told to come back later (HTTP 503).",
      }),
    ),
    mode: z.enum(["maintenance", "coming-soon"]).meta(
      m("Page style", {
        widget: "select",
        optionLabels: { maintenance: "Under maintenance", "coming-soon": "Coming soon" },
      }),
    ),
    heading: z
      .string()
      .trim()
      .max(80)
      .meta(m("Heading", { help: "Leave empty to use the default for the page style." })),
    message: z
      .string()
      .trim()
      .max(400)
      .meta(
        m("Message", {
          widget: "textarea",
          help: "Leave empty to use the default for the page style.",
        }),
      ),
    showContact: z.boolean().meta(m("Show WhatsApp and email buttons")),
  }),
  robots: z.object({
    allowIndexing: z.boolean().meta(
      m("Allow search engines to index the site", {
        help: "Turn off to hide the whole site from search engines for now. Analytics keep working either way. Staging is always hidden.",
      }),
    ),
  }),
} as const;

export type SettingsKey = keyof typeof settingsSchemas;
export type SettingsValue<K extends SettingsKey> = z.infer<(typeof settingsSchemas)[K]>;
export const SETTINGS_KEYS = Object.keys(settingsSchemas) as SettingsKey[];

export const SETTINGS_SECTIONS: Record<SettingsKey, { label: string; description: string }> = {
  general: { label: "General", description: "Site name, title template and logos." },
  contact: { label: "Contact", description: "Contact details, address, map and opening hours." },
  whatsapp: { label: "WhatsApp", description: "Prefilled message for WhatsApp buttons." },
  social: { label: "Social", description: "Social media profiles." },
  navigation: { label: "Navigation", description: "Header and footer menus." },
  listings: {
    label: "Listing pages",
    description: "Headings and descriptions of the equipment catalogue and case studies pages.",
  },
  testimonials: {
    label: "Testimonials",
    description: "Switch the home page testimonials section on or off.",
  },
  seoDefaults: { label: "SEO defaults", description: "Fallback description and share image." },
  analytics: { label: "Analytics", description: "GA4, Search Console, Bing and Clarity IDs." },
  cookieBanner: { label: "Cookie banner", description: "Consent banner text and buttons." },
  robots: { label: "Search engines", description: "Indexing switch for production." },
  maintenance: {
    label: "Maintenance mode",
    description:
      "Switch the public site to a maintenance or coming-soon page. Admins can still browse it.",
  },
};

export const isSettingsKey = (value: string): value is SettingsKey => value in settingsSchemas;
