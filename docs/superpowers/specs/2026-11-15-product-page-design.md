# Product detail template: section-to-field map

Status: built 2026-11-15 (migration 0004_product_template). Prototype: `_reference/prototypes/ke-product-prototype-v2.html`.

One coded template renders every product at `/products/[category]/[slug]`. Each part of the page comes from a dashboard field, a Settings value, or coded copy. Nothing in the layout is per-product HTML. That way, adding a product means filling the same form, and every product page has the same structure.

## Map

| Page part                                  | Source                                                                                                         | Status                                                 |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Gallery (thumbs, slides, zoom)             | `imageIds` (first = main), alt text from Media                                                                 | exists                                                 |
| Stock badge on the image, top right        | `availability`: In stock / On order / Discontinued                                                             | exists                                                 |
| Back link above H1                         | primary category name and URL                                                                                  | exists                                                 |
| H1                                         | `title`                                                                                                        | exists                                                 |
| Lede under H1                              | `shortDescription` (also cards and meta fallback)                                                              | exists                                                 |
| Three key figures                          | spec rows ticked **Show in hero** (max 3, in order)                                                            | **new**: `highlight` flag inside `specifications` JSON |
| Price + note                               | `priceDisplay`, `priceMin`, `priceMax`; note text is coded per mode                                            | exists                                                 |
| Get a quote / WhatsApp                     | `ctaMode`; WhatsApp text from Settings template + title + URL                                                  | exists                                                 |
| Trust line (shipping, spares, warranty)    | coded in `src/content/product-page.ts`                                                                         | coded                                                  |
| Overview heading                           | `overviewHeading` (one line, ≤ 80 chars)                                                                       | **new column**                                         |
| Overview paragraph                         | `overviewIntro` (plain text, ≤ 400 chars)                                                                      | **new column**                                         |
| Feature tiles (3)                          | `features` as `{title, text, imageId}`                                                                         | **change**: today it is `string[]`                     |
| "More about this machine" (folded, SEO)    | `description` rich text: per-product copy such as "Who it suits"                                               | exists                                                 |
| Shipping / service / what the price covers | coded in `src/content/product-page.ts`, same on every product                                                  | coded                                                  |
| Spec tables                                | `specifications` `{group, label, value, unit}`, grouped by `group`                                             | exists                                                 |
| Dimension drawing                          | `widthMm`, `depthMm`, `heightMm`, `weightKg` drive a generic outline; optional `dimensionImageId` replaces it  | **new columns**                                        |
| Related products                           | `relatedProductIds`, topped up to 4 from the same category; rendered with the homepage `FeaturedProducts` loop | exists                                                 |
| Quote popup                                | `title`, `sku`, category, main image, price. Chips: This machine / Several pieces / Full kitchen build         | coded; **new** `need` value on enquiries               |
| Sticky bar                                 | `title`, price, main image                                                                                     | exists                                                 |
| Title, meta, canonical, OG                 | SEO group, with fallbacks to title and `shortDescription`                                                      | exists                                                 |
| JSON-LD                                    | `Product` + `AggregateOffer` (range only) + `additionalProperty` from specs + `BreadcrumbList`                 | exists in code                                         |

## Decisions in this template

- **No visible breadcrumb trail.** A single back link to the category, plus `BreadcrumbList` in JSON-LD and the category in the URL.
- **Single machines are shipped, not installed.** Installation is only mentioned as part of a full kitchen build (links to the Commercial Kitchen Setup page).
- **Only Overview and Specifications** for now. Downloads (`documentIds`) stay in the schema but are hidden until there are datasheets.
- **Copy is short.** The longer SEO copy lives in the folded section, so it is in the HTML but not in the visitor's way.
- **Headings line height:** page H1 is 1.12 and H2 is 1.2 (the site-wide `.h2` is 1.12, which feels tight on two-line headings).

## Schema changes needed (one migration)

1. `products`: add `overview_heading` (varchar 120), `overview_intro` (text), `width_mm`, `depth_mm`, `height_mm` (int), `weight_kg` (decimal 6,1), and `dimension_image_id` (FK to media, set null).
2. `products.features`: switch the JSON shape to `{title, text, imageId}`, capped at 6, with the first 3 shown. A data migration turns existing strings into `{title: string, text: "", imageId: null}`.
3. `specifications` JSON: add an optional `highlight: boolean`. The validator allows at most 3.
4. `enquiries`: add `need` (enum `product` | `several` | `kitchen`, nullable).
5. Admin product form: group the fields to follow the page (Hero → Overview → Specifications → Related → SEO) so editors fill it top to bottom.

Publish rules then add: at least one image with alt text, `shortDescription`, and at least one spec row.
