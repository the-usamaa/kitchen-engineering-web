/**
 * Every enum-like value in the app. Schema columns, Zod schemas and UI all import
 * from here so a status or role is never spelled out as a bare string elsewhere.
 */

export const USER_ROLES = ["admin", "editor"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const CONTENT_STATUSES = ["draft", "published", "scheduled", "archived"] as const;
export type ContentStatus = (typeof CONTENT_STATUSES)[number];

export const PAGE_KINDS = ["coded", "generic"] as const;
export type PageKind = (typeof PAGE_KINDS)[number];

/** One `pages` row per coded page; created by seed, never deletable from the dashboard. */
export const CODED_PAGE_KEYS = ["home", "about", "b2b", "contact", "faqs"] as const;
export type CodedPageKey = (typeof CODED_PAGE_KEYS)[number];

export const ENQUIRY_STATUSES = ["new", "read", "replied", "spam"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const ENQUIRY_TYPES = ["general", "product", "b2b"] as const;
export type EnquiryType = (typeof ENQUIRY_TYPES)[number];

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

export const SECTION_BLOCK_TYPES = [
  "rich_text",
  "image_text",
  "feature_grid",
  "cta_banner",
  "faq",
  "logo_strip",
  "testimonials",
  "gallery",
  "case_study_list",
  "product_list",
  "contact_form",
] as const;
export type SectionBlockType = (typeof SECTION_BLOCK_TYPES)[number];

/** Top-level paths owned by app routes; no page may use them as a slug. */
export const ROUTE_RESERVED_SLUGS = [
  "admin",
  "api",
  "sitemap.xml",
  "robots.txt",
  "_next",
  "case-studies",
  "products",
  "catalogue",
  "media-local",
  "page-not-found",
] as const;

/** Generic-page slugs that would collide with routes or coded pages (docs/02). */
export const RESERVED_SLUGS = [...ROUTE_RESERVED_SLUGS, ...CODED_PAGE_KEYS] as const;

/** Statuses a coded page can take; coded pages are never archived or deleted. */
export const CODED_PAGE_STATUSES = ["draft", "published", "scheduled"] as const;

export const MAX_CATEGORY_DEPTH = 2;
export const MAX_SLUG_LENGTH = 75;
