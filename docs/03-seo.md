# 03 — SEO Rules

## SEO field group (add to every public content type)

| Field                            | Rule                                                             |
| -------------------------------- | ---------------------------------------------------------------- |
| `seo_title`                      | Optional override. Fallback: `{title}                            | {site name}`. Target ≤ 60 chars. |
| `seo_description`                | Fallback: `summary`/`short_description`, trimmed to ≤ 155 chars. |
| `canonical_url`                  | Optional override. Default is the page's own absolute URL.       |
| `og_title`, `og_description`     | Fallback to SEO title/description.                               |
| `og_image_id`                    | Fallback: featured image, then site default. Size 1200×630.      |
| `robots_index` / `robots_follow` | Default true/true. Admin and thin pages set noindex.             |
| `focus_keyword`                  | Editor aid only; never rendered.                                 |
| `schema_override`                | Optional JSON-LD merge for special cases.                        |

Dashboard SEO panel must show: SERP preview, character counters, warnings for missing description, missing alt text, duplicate title across site, slug over 75 chars.

## Metadata implementation

- Use `generateMetadata` on every route. Titles use a template from Settings.
- Absolute canonical URLs built from `NEXT_PUBLIC_SITE_URL`. One canonical per page; paginated lists canonical to themselves.
- `metadataBase` set globally.
- Staging/preview environments: `noindex` via env flag AND `X-Robots-Tag` header.

## Structured data (JSON-LD, server-rendered)

- Site-wide: `Organization` (or `LocalBusiness` if they have a location) and `WebSite`.
- Pages: `WebPage`; the FAQs page emits `FAQPage` from its coded FAQ list.
- Case studies: `Article` (or `CreativeWork`) with `headline`, `image`, `datePublished`, `dateModified`, `author`/`publisher`.
- Products: `Product` (+ `Offer` only when a real price is shown); categories: `CollectionPage` + `ItemList`.
- All pages except home: `BreadcrumbList`.
- Validate output against Google Rich Results Test before launch.

## Crawling and indexing

- `app/sitemap.ts`: published, indexable URLs only, with accurate `lastModified`. Split by type if > 500 URLs.
- `app/robots.ts`: allow all on production; disallow `/admin` and `/api`; reference the sitemap.
- Redirect table in DB, applied in middleware before routing. Slug changes auto-create 301s. Avoid redirect chains.
- Custom 404 with helpful links; return a real 404 status. Soft-deleted or draft content returns 404 (or 410 for deleted).
  - Implemented in `src/proxy.ts` (statuses can't be set once a page streams): redirects table first (301/302, and 410 rows written when published content is deleted), then a live-content check that rewrites misses to a static 404.

## On-page

- One `<h1>` per page. Logical heading order. Descriptive link text.
- Images: `next/image`, explicit width/height, meaningful `alt` (empty alt only for decorative), modern formats, lazy-load below the fold, priority for the LCP image.
- URLs: lowercase, hyphenated, no dates unless meaningful, stable.
- Internal linking: related items on case studies and products, breadcrumbs everywhere, footer links to key pages.
- Content: each page has a distinct purpose and primary keyword; no duplicate or thin pages indexed.

## Performance (ranking factor)

- Core Web Vitals targets: LCP < 2.5s, INP < 200ms, CLS < 0.1.
- Fonts via `next/font` with `display: swap`. No render-blocking third-party scripts; load analytics with `afterInteractive`/lazy.
- Prefer Server Components; keep client JS small.

## Launch checklist

- [ ] Titles/descriptions unique and set on all indexable pages
- [ ] Sitemap submitted to Google Search Console and Bing
- [ ] robots.txt correct on production, noindex removed from production
- [ ] Redirects from old site mapped (if replacing an existing site)
- [ ] Schema validated
- [ ] Analytics + Search Console verified
- [ ] Google Business Profile linked/updated (if local business)
- [ ] HTTPS enforced, single canonical host (www vs non-www)
