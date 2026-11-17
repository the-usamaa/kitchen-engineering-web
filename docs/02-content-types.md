# 02 — Content Types

Every type includes the **shared columns** and **SEO group** (see docs/01 and docs/03). Fields below are the type-specific ones. Adjust per client in Phase 0, then freeze before Phase 2.

## Pages

Static pages only. No page builder and no dashboard content fields.

- Home, About, B2B, Contact, FAQs, Privacy Policy, Terms (`CODED_PAGE_KEYS`).
- Layout **and copy** are coded: one component per page in `src/components/site/pages/` (registry `CODED_PAGES`), shared copy such as the FAQ list in `src/content/`. Pages use shared components and loops, but none of that is managed from the dashboard.
- Storage: one `pages` row per page (`key`, `title`, `slug`, `status`, `published_at`, `scheduled_for`) plus the SEO group. That is everything the dashboard edits.
- Rows are created by seed and cannot be deleted from the dashboard. Slugs are editable by admins only, with an automatic 301; home is always `/`. Status: draft, published or scheduled (draft hides the page: 404).
- Each page component exports a `summary` used as the meta description fallback when the SEO description is empty.
- The FAQs page emits `FAQPage` schema from its coded FAQ list.
- Reserved slugs: `admin`, `api`, `sitemap.xml`, `robots.txt`, `_next`, `case-studies`, `products`, `catalogue`, `media-local`, `page-not-found`.
- Location pages will be their own content type (decided later), not pages.

## Case Studies

URL: `/case-studies/[slug]`

- `title`, `slug`, `client_name`, `client_logo_id`, `industry`, `location`
- `summary` (1–2 sentences, used on cards and meta fallback)
- `challenge`, `solution`, `results` (rich text)
- `metrics` — array of `{label, value, note}` (e.g. "+142% leads")
- `services_provided` — tags
- `project_date`, `duration`
- `featured_image_id` (cover and the "after" photo), `gallery_ids[]`
- `chapters` — up to 4 of `{line, imageId}`: big story photos with one short line each (challenge, build, result)
- `before_image_id`, `after_image_id` — optional pair; both or neither; drives the before/after slider
- `testimonial_quote`, `testimonial_author`, `testimonial_role`
- `related_case_study_ids[]`, `featured` (boolean), `sort_order`
- Publish requires: title, summary, featured image with alt text, and at least one story photo or one of challenge / solution / results.
- Template: `docs/superpowers/specs/2026-11-17-case-study-design.md`. Archive `/case-studies` supports `?industry=` filtering.

## Products / Catalogue (enquiry-based unless told otherwise)

URLs: `/products` (all), `/products/[category]` (category), `/products/[category]/[slug]` (detail)

**product_categories**

- `name`, `slug`, `parent_id` (max 2 levels), `description`, `image_id`, `sort_order`, SEO group

**products**

- `title`, `slug`, `sku` (unique, optional), `category_id` (primary) + `extra_category_ids[]`
- `short_description`, `description` (rich text)
- `images` — ordered media ids, first is primary, alt text required
- `specifications` — array of `{group, label, value, unit}`
- `overview_heading`, `overview_intro` — Overview section heading and paragraph
- `features` — array of `{title, text, imageId}`; the first 3 render as image tiles (legacy plain strings are read as titles)
- `width_mm`, `depth_mm`, `height_mm`, `weight_kg`, `dimension_image_id` — drive the dimension figure and a "Size and weight" spec group
- Specification rows may set `highlight` (max 3): shown as big figures in the hero
- `documents` — array of media ids (datasheets, PDFs)
- `price_min`, `price_max` (nullable, whole PKR; a fixed price is min = max), `currency` (default `PKR`), `price_display` (`range` | `on_request`), `availability` (`in_stock` | `on_order` | `discontinued`). A shown range still carries the enquiry CTA. (Changed from single `price` at client request — see DECISIONS.md.)
- `related_product_ids[]`, `featured`, `sort_order`
- `brand`, `model` (optional)
- `cta_mode`: `enquiry_and_whatsapp` (default) | `enquiry` | `whatsapp` | `buy_link` (+ `external_url`). The WhatsApp message is prefilled from Settings → WhatsApp template with the product/page title and URL, and each click is logged in `lead_events`.
- Detail template and field map: `docs/superpowers/specs/2026-11-15-product-page-design.md`. Quote popup posts to `/api/enquiries/quote` (phone required, email not asked; `enquiries.need` = product | several | kitchen).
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
