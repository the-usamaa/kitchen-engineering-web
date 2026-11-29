/**
 * Every enum-like value in the app. Schema columns, Zod schemas and UI all import
 * from here so a status or role is never spelled out as a bare string elsewhere.
 */

export const USER_ROLES = ["admin", "editor"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const CONTENT_STATUSES = ["draft", "published", "scheduled", "archived"] as const;
export type ContentStatus = (typeof CONTENT_STATUSES)[number];

/**
 * Every static page of the site. Each is a route component in code (src/components/site/
 * pages/); its `pages` row holds only the URL slug, publish status and SEO, is created by
 * seed and is never deletable from the dashboard.
 */
export const CODED_PAGE_KEYS = [
  "home",
  "about",
  "services",
  "b2b",
  "service-cold-rooms",
  "service-design",
  "service-fabrication",
  "service-ventilation",
  "service-ducting",
  "service-maintenance",
  "service-pos",
  "contact",
  "faqs",
  "privacy",
  "terms",
] as const;
export type CodedPageKey = (typeof CODED_PAGE_KEYS)[number];

export const ENQUIRY_STATUSES = ["new", "read", "replied", "spam"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const ENQUIRY_TYPES = ["general", "product", "b2b"] as const;
export type EnquiryType = (typeof ENQUIRY_TYPES)[number];

/** The choice on the product quote popup: this product, several pieces, or a full kitchen build. */
export const ENQUIRY_NEEDS = ["product", "several", "kitchen"] as const;
export type EnquiryNeed = (typeof ENQUIRY_NEEDS)[number];

/**
 * What a visitor can tick on the contact and service-page forms. The first eight are the
 * service pages (names must match src/content/services.ts); the last two are not services.
 */
export const ENQUIRY_SERVICES = [
  "Commercial kitchen setup",
  "Cold rooms",
  "Design and layouts",
  "Stainless steel fabrication",
  "Hoods and ventilation",
  "Kitchen ducting",
  "Maintenance and repair",
  "POS systems",
  "Equipment",
  "Something else",
] as const;
export type EnquiryService = (typeof ENQUIRY_SERVICES)[number];

/** True when at least one ticked option is a real service. */
export const asksForService = (services: readonly string[] | null | undefined) =>
  (services ?? []).some((s) => s !== "Equipment" && s !== "Something else");

/** Contact actions that leave the site, so we only learn about them by logging the click. */
export const LEAD_EVENT_TYPES = ["whatsapp_click", "phone_click", "email_click"] as const;
export type LeadEventType = (typeof LEAD_EVENT_TYPES)[number];

/** `range` shows price_min–price_max (still with an enquiry CTA); `on_request` hides price. */
export const PRICE_DISPLAYS = ["range", "on_request"] as const;
export type PriceDisplay = (typeof PRICE_DISPLAYS)[number];

export const AVAILABILITIES = ["in_stock", "on_order", "discontinued"] as const;
export type Availability = (typeof AVAILABILITIES)[number];

export const CTA_MODES = ["enquiry_and_whatsapp", "enquiry", "whatsapp", "buy_link"] as const;
export type CtaMode = (typeof CTA_MODES)[number];

/** Catalogue filter: which businesses a product suits (one product can suit several). */
export const BUSINESS_TYPES = ["cafe", "restaurant", "bakery", "hotel", "fastfood"] as const;
export type BusinessType = (typeof BUSINESS_TYPES)[number];

/** Catalogue filter: how a product is powered. Gas matters in Pakistan because of load-shedding. */
export const POWER_SOURCES = ["electric", "gas"] as const;
export type PowerSource = (typeof POWER_SOURCES)[number];

/** Sort orders of the public catalogue and search pages; the first is the default. */
export const CATALOGUE_SORTS = ["featured", "price-asc", "price-desc", "az", "category"] as const;
export type CatalogueSort = (typeof CATALOGUE_SORTS)[number];

export const DEFAULT_CURRENCY = "PKR";

/** Codes an admin can choose for a redirect. */
export const REDIRECT_STATUS_CODES = [301, 302] as const;
export type RedirectStatusCode = (typeof REDIRECT_STATUS_CODES)[number];

/** Written automatically when published content is deleted: the old URL answers 410 Gone. */
export const GONE_STATUS_CODE = 410;
export type RedirectRowStatus = RedirectStatusCode | typeof GONE_STATUS_CODE;

export const AUDIT_ACTIONS = [
  "create",
  "update",
  "publish",
  "unpublish",
  "delete",
  "restore",
  "login",
  "logout",
  "export",
  "import",
] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

/** Top-level paths owned by app routes; no page may use them as a slug. */
export const ROUTE_RESERVED_SLUGS = [
  "admin",
  "api",
  "sitemap.xml",
  "robots.txt",
  "_next",
  "case-studies",
  "blog",
  "products",
  "catalogue",
  "search",
  "media",
  "page-not-found",
] as const;

/** Statuses a coded page can take; coded pages are never archived or deleted. */
export const CODED_PAGE_STATUSES = ["draft", "published", "scheduled"] as const;

export const MAX_CATEGORY_DEPTH = 2;
export const MAX_SLUG_LENGTH = 75;
