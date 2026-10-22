# 02 — Content Types

Every type includes the **shared columns** and **SEO group** (see docs/01 and docs/03). Fields below are the type-specific ones. Adjust per client in Phase 0, then freeze before Phase 2.

## Pages

Two kinds. Do not build a full drag-and-drop page builder.

### A. Coded pages (Home, About, Contact, FAQs, B2B, other one-offs)

- Layout is hand-built React in its own route file, designed per page.
- Content is editable in the dashboard through **named fields** defined per page in a config (`src/config/page-fields.ts`), e.g. `hero_heading`, `intro_text`, `faq_items[]`, `cta_label`, `cta_url`, images by media id.
- Storage: one `pages` row per coded page (`key` such as `home`, `about`), with a `fields` JSON validated by a per-page Zod schema, plus the SEO group.
- The dashboard form for each page is generated from its field config, so adding a field means editing the config, not building a new screen.
- Coded pages are created by seed, cannot be deleted from the dashboard, and their slugs are locked (editable only by admin, with an automatic 301).
- Pages with FAQ content emit `FAQPage` schema.

### B. Generic pages (future/extra pages the client adds: campaign landing pages, legal pages)

- Fields: `title`, `slug`, `parent_id` (optional), hero fields, and `sections` — an ordered JSON array of typed blocks validated by Zod:
  - `rich_text`, `image_text`, `feature_grid`, `cta_banner`, `faq`, `logo_strip`, `testimonials`, `gallery`, `case_study_list`, `product_list`, `contact_form`
- One shared template renders any generic page. Fully creatable/deletable in the dashboard.

### Shared

- `status`, `published_at`, and the SEO group apply to both kinds.
- Reserved slugs for generic pages: `admin`, `api`, `sitemap.xml`, `robots.txt`, `_next`, `case-studies`, `products`, `catalogue`, plus every coded page key.

## Case Studies

URL: `/case-studies/[slug]`

- `title`, `slug`, `client_name`, `client_logo_id`, `industry`, `location`
- `summary` (1–2 sentences, used on cards and meta fallback)
- `challenge`, `solution`, `results` (rich text)
- `metrics` — array of `{label, value, note}` (e.g. "+142% leads")
- `services_provided` — tags
- `project_date`, `duration`
- `featured_image_id`, `gallery_ids[]`
- `testimonial_quote`, `testimonial_author`, `testimonial_role`
- `related_case_study_ids[]`, `featured` (boolean), `sort_order`
- Publish requires: title, summary, featured image with alt text, at least one section filled.

## Products / Catalogue (enquiry-based unless told otherwise)

URLs: `/products` (all), `/products/[category]` (category), `/products/[category]/[slug]` (detail)

**product_categories**

- `name`, `slug`, `parent_id` (max 2 levels), `description`, `image_id`, `sort_order`, SEO group

**products**

- `title`, `slug`, `sku` (unique, optional), `category_id` (primary) + `extra_category_ids[]`
- `short_description`, `description` (rich text)
- `images` — ordered media ids, first is primary, alt text required
- `specifications` — array of `{group, label, value, unit}`
- `features` — array of short strings
- `documents` — array of media ids (datasheets, PDFs)
- `price_min`, `price_max` (nullable, whole PKR; a fixed price is min = max), `currency` (default `PKR`), `price_display` (`range` | `on_request`), `availability` (`in_stock` | `on_order` | `discontinued`). A shown range still carries the enquiry CTA. (Changed from single `price` at client request — see DECISIONS.md.)
- `related_product_ids[]`, `featured`, `sort_order`
- `brand`, `model` (optional)
- `cta_mode`: `enquiry_and_whatsapp` (default) | `enquiry` | `whatsapp` | `buy_link` (+ `external_url`). The WhatsApp message is prefilled from Settings → WhatsApp template with the product/page title and URL, and each click is logged in `lead_events`.
- If a price range is shown, emit `Product` + `AggregateOffer` (`lowPrice`/`highPrice`, `priceCurrency`); if not, emit `Product` without `offers`.

## Settings (single record, not a post type)

Site name, tagline, logo (light/dark), favicon, contact email/phone/WhatsApp/address, opening hours, social links, header and footer menus, default OG image, analytics/pixel IDs, cookie banner text, robots toggle (staging = noindex).

## Enquiries

Not editable by the public. Created by the contact/enquiry forms; managed in dashboard (docs/01).

## Rules for adding a new content type later

1. Add schema + migration.
2. Add Zod schema in `src/lib/validation/`.
3. Add dashboard list/edit screens using the shared form components.
4. Add SEO group, sitemap entry, revalidation tags.
5. Add public template(s).
6. Update this file.
