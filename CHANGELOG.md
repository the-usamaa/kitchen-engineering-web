# Changelog

## 2026-11-24 — Services, testimonials, motion pack, housekeeping

### Done

- **Motion pack site-wide** (docs/08-motion.md): page and route loaders, hero wipe, pack buttons, fields, cards and before/after; Chakra Petch for headings; pagination on catalogue, categories, search, case studies and blog.
- **Maintenance mode** in Settings (503 for visitors, admins pass through, reminder bar). **Enquiry emails:** business alert plus visitor copy, HTML and text (`npm run email:check`).
- **Service pages:** `/services` plus Design, Fabrication, Ventilation, Ducting and Maintenance pages (`src/content/services.ts`, `src/components/site/pages/service.tsx`), with a services row on Home. Plan and keyword targets: `docs/superpowers/specs/2026-11-22-service-pages-seo-plan.md` (waiting for client sign-off; unconfirmed claims stay out and are tracked in `_reference/prototypes/pages/UNCONFIRMED.md`).
- **Testimonials:** table, admin screen (`/admin/testimonials`, optional video URL), public section on Home. Migrations 0010 and 0011.
- **SEO:** secondary keywords on pages, products, categories, case studies and posts, and a featured image for coded pages (migration 0009; `db:seed-page-images`).
- **Imagery:** new about, owner, crew, service, card and tile images in `public/site`, reels in `public/home/reels`, second hero and rebrand images; the old category rail and reels components were removed.
- **Analytics wiring:** GA4, Microsoft Clarity and the cookie banner now render from Settings → Analytics (nothing loads until the visitor accepts; off on staging via `NEXT_PUBLIC_NOINDEX=true`). Search Console and Bing verification tags are added to every public page. Previously the settings existed but nothing used them.
- **Slug:** the B2B page is `/commercial-kitchen-setup`; CLAUDE.md updated.
- **Catalogue, all 52 products:** `content/launch/catalogue.json` now holds the rewritten names, slugs, SEO titles and descriptions, copy, specs and 14 categories from the Nov 2026 SEO workbook. `npm run db:launch-products` applies it to an existing database (renamed slugs and categories get 301s, including the old product URLs; `-- --publish` publishes everything). The first 8 products now use the correct hero and use-case renders. 11 products had a placeholder render (the same chiller image); their hero, use-case and close-ups were regenerated in Flow from the supplier photos. The 32 new products have three Flow close-ups each, matching their three overview features.
- **Cookie banner** is off by default (Settings, Cookie banner turns it on). With it off, GA4 and Clarity load for all visitors once their IDs are filled in.
- **Housekeeping:** `_reference/` cleaned (duplicate zips, stale renders, the v1 homepage visuals and every `.DS_Store` removed).

### Open

- Specs for all 52 products come from comparable commercial models (workbook status Typical, confirm on the unit). Check each against the supplier's model data before cut-over.
- Service-page copy and the five services need client sign-off before cut-over.

## 2026-11-18 — Homepage sections, header search, release flow, image serving

### Done

- **Homepage:** straight colour logo strip with a "Trusted by" label; new stats band (sample figures), industries grid and testimonial reels (sample quotes, no videos yet); sections reordered for a light/dark rhythm. Hero fixed: a missing space made the slide class `slideactive`, so no slide was ever shown or advanced.
- **Header:** inline search with live product matches (`/api/search`, rate-limited), Contact link, new link order (`npm run db:header-nav` applies it to an existing database).
- **Product pages:** the three overview images are also in the gallery; the "more" accordion is open content; photo counters and index numbers removed from image cards.
- **Release and images:** `npm run release`, image loader using the pre-made WebP copies, one-year cache for optimizer output (docs/06).

## 2026-11-18 — Audit pass: fixes

### Done

- **Media safety:** the "in use" check now covers case-study Before/After photos and story photos, so deleting one is blocked instead of silently breaking a live page (test added).
- **Turnstile fails closed:** in production on a real host, a missing `TURNSTILE_SECRET_KEY` now refuses submissions instead of skipping the check.
- **Request body cap:** the three public endpoints read at most 10 KB (4 KB for the click beacon) and reject larger bodies.
- **Cache:** media changes now expire the media tag immediately, so a replaced file never serves a dead URL.
- **SEO and a11y:** every page has an `og:image` (fallback hero), footer headings are `h2`, the projects archive has an `h2`, small touch targets get a 44px hit area.

### Open (needs a decision)

- Rate-limit IP on Hostinger/Cloudflare: check the real proxy headers on staging, then set the trusted hop count.
- Login lockout is per account, so someone can keep an admin locked out; consider per account plus IP.
- CSP and HSTS are still deferred to Phase 7; a strict CSP could go on `/admin` now.
- Smaller: send enquiry email in `after()`, rate-limit the current-password check, check Turnstile hostname.

## 2026-11-17 — Case Studies: archive and single templates built

### Done

- **Schema (migration `0006_case_study_story`):** `chapters` (JSON, up to 4 `{line, imageId}`), `before_image_id`, `after_image_id`. Validation, publish rules (story photo or a text section; before/after together), admin editor and save action updated; tests added.
- **Public templates:** `/case-studies` (hero with count, industry chips as `?industry=` links, wide/narrow photo grid, CTA) and `/case-studies/[slug]` (cover, intro with first 3 metrics, story photos, optional testimonial, before/after slider, gallery with lightbox, folded text sections, related, CTA). Components in `src/components/site/case-studies/`, copy in `src/content/case-studies.ts`. Ported from the approved prototype.
- **Sample data:** `npm run db:case-studies` replaces all case studies with 5 fictional projects (restaurant, café, hotel, bakery, cloud kitchen) and AI-generated placeholder photos from Google Flow (`src/db/seed-data/case-study-images/`, ~21 MB).
- Public query gained an industry filter and industry list; archive page size is now 24.

### Next

- Real projects, real before photos and consented client quotes replace the samples.
- Licensed Elegtro Volt / Montech fonts (stand-ins in use).

### Open questions

- Pagination UI is a minimal prev/next; fine until there are more than 24 projects.

## 2026-10-25 — Dashboard design pass and analytics overview

### Done

- **Design tokens in three layers** (`src/app/globals.css`): placeholder palette (`--orange-*`, `--steel-*`) → semantic tokens (`--primary`, `--surface`, `--sidebar-*`, `--chart-*`…) → motion and type (`--ease-out`, `--font-sans`). Brand guidelines only need to change the palette hex values.
- **Admin shell:** dark steel sidebar with icons and an orange active marker; sticky breadcrumb bar with "View site"; below `lg` a top bar and a `<dialog>` drawer (focus trap, Escape, closes on navigation).
- **Shared UI:** buttons with press feedback, badges with status dots, filter bars as a two-column grid on phones, tinted table headers and a readable first column when tables scroll sideways, redesigned sign-in screen.
- **Overview (`/admin`):** 7/30/90-day range switch (`?range=`), KPI cards with change vs the previous period and sparklines, stacked leads-over-time chart (series toggles, hover/tap/arrow-key tooltip), inbox health (waiting count, oldest unread, status split, response rate), lead sources/pages/enquiry-type tabs, weekday × hour heatmap (Pakistan time), top products by leads, latest enquiries, content counts. All from existing enquiry and lead-event data; no schema change.
- Aggregation in `src/lib/admin/overview.ts` with 10 unit tests; `npm run db:demo-leads` (local only, `-- --clear` removes them) adds 120 days of sample leads for previewing.

### Next

- Swap palette values (and font) when the brand guidelines arrive.

### Open questions

- Brand colours, font and logo.

## 2026-10-24 — Static pages coded, SEO-only in the dashboard; branches merged (`main`)

### Done

- **Branches merged:** `main` fast-forwarded to `review-fixes` (Phases 1–5); `db-mysql-migration` was already contained and is deleted.
- **Pages are static and coded:** Home, About, B2B, Contact, FAQs, Privacy, Terms. Each is a component in `src/components/site/pages/` (registry `CODED_PAGES`); the FAQ list is `src/content/faqs.ts` and feeds the FAQPage JSON-LD. Copy is placeholder until the client supplies it; designs come in Phase 6.
- **Dashboard → Pages** lists the seven pages; the editor has Basics (name, slug), Publishing and SEO only. No "New page", no delete.
- **Removed:** generic pages and the block editor (`blocks.ts`, `blocks-widget.tsx`, generic editor/actions, `/admin/pages/new`, `/[slug]/[child]`), the per-page field config (`page-fields.ts`) and the `blocks` form widget.
- **Migration `0003_static_pages_seo_only`:** drops `kind`, `parent_id`, hero fields, `sections`, `fields`; `key` is now required. Generic Privacy/Terms rows become coded rows; other generic pages are deleted (410 if ever published). Applied and checked on local MySQL.
- Docs updated: CLAUDE.md (content types, non-negotiable), docs/00, 02, 03, 05, DECISIONS.
- `npm run check` passes (287 tests; the generic-page and block tests went with the code).

### Next

- Run `npm run db:migrate` on staging before deploying this build.
- Phase 6 (design tokens first).

## 2026-10-23 — Phase 5: public data layer (branch `review-fixes`)

### Done

- **Published-only reads** (`src/db/queries/public/`): settings, media, pages (home at `/`, coded pages by their DB slug, generic pages and `/parent/child`), categories and products (main category + parent must be live; extra categories included in listings), case studies, sitemap entries. One rule, `isLive()`: `status = published` and not deleted. Related products/case studies and relation ids are filtered to live records; author and focus keyword never leave the DB.
- **Caching:** every reader is `use cache` + `cacheLife("max")` + tags that match what the admin actions and the cron job already fire (`pages`, `page:{slug}` for every slug in the path, `products` + `categories` + `product:{slug}`, `case-studies` + `case-study:{slug}`, `settings`, `media`).
- **Proxy** (`src/proxy.ts`): for public GET/HEAD requests, the redirects table (one indexed lookup; trailing slash stripped, encoded and decoded spellings tried, query string kept, hits counted after the response), then a check that live content exists at a content URL: missing → real 404 (rewrite to `/page-not-found`), product under a non-main category → 308. Pages stream with Cache Components, so this is where statuses are decided.
- **410 Gone:** deleting published content writes a 410 row in `redirects` (migration `0002`: `to_path` nullable); redirects into that URL become 410 too. Shown as "Gone (content deleted)" in the Redirects manager (filter "410"); editing it into a 301 points the old URL somewhere. Hand-made redirects to a deleted URL are refused. Content going live at the path removes the row.
- **Routes** (bare stubs until Phase 6): `/`, `/[slug]`, `/[slug]/[child]`, `/products`, `/products/[category]` (paginated, canonical to itself), `/products/[category]/[slug]`, `/case-studies` (paginated), `/case-studies/[slug]`, `not-found`. Each has `generateMetadata` (title template, description fallbacks, absolute canonical, OG/Twitter, robots = record AND Settings → Search engines AND not `NEXT_PUBLIC_NOINDEX`).
- **`sitemap.xml`** (published, indexable, canonical URLs with `lastModified`) and **`robots.txt`** (allow all but `/admin`, `/api` when indexable; otherwise disallow all).
- **JSON-LD** (`src/lib/seo/json-ld.ts`): Organization/LocalBusiness, WebSite, WebPage, BreadcrumbList, FAQPage (FAQs page and FAQ blocks), Article (case studies), Product with Offer/AggregateOffer only when a price is shown, CollectionPage + ItemList. `<` escaped.
- **`schema_override` editor** in every SEO panel: JSON object, validated, merged over the page's main entity (keeps `@id`, drops `@context`).
- **Settings → Listing pages:** heading, intro and meta description for `/products` and `/case-studies`.
- Nothing reads the database at build time (verified with an unreachable `DATABASE_URL`).
- Tests: 319 (public readers against MySQL incl. drafts/scheduled/deleted/hidden parents, tag coverage, sitemap, proxy path resolution, 410 rows, redirect lookup, metadata and JSON-LD builders, override validation).
- Verified on `next start`: an admin save shows on the public page on the next request; unpublishing 404s the URL and drops it from the category page and sitemap; deleting a published page answers 410 and shows in Redirects; `/shop` 301s; unknown, `.html` and 3-segment URLs 404; override JSON refused when invalid and merged when valid.

### Next

- Phase 5 gate report (done 2026-10-24), then Phase 6 (design tokens first).
- Local test admin `phase5-check@example.test` was created for the browser checks; deactivate it from Users when convenient.

### Open questions

- Enquiry retention period (docs/04).
- Resend account + verified sending domain.
- The old site's URL list for the redirects import.

## 2026-10-23 — Pre-Phase-5 review fixes (branch `review-fixes`)

Code review of Phases 1–4 (auth/security, data model/MySQL, dashboard CRUD): no critical issues; Phase 1–4 gates pass. Fixed before Phase 5:

### Done

- Rich-text columns (`products.description`, `case_studies.challenge/solution/results`) → MEDIUMTEXT (migration `0001`); 50k non-ASCII characters no longer truncate on Hostinger.
- Rate limits keyed on the right-most `X-Forwarded-For` entry (the proxy's), not the client-supplied left-most one.
- Scheduled publishing: `POST /api/cron/publish-scheduled` (bearer `CRON_SECRET`, new env var) publishes due pages, case studies, categories and products, refreshes cache tags, audits, and prunes expired rate limits. Hostinger cron setup in docs/06.
- Saving an overdue scheduled record publishes it instead of failing "Must be in the future"; a newly chosen past time is still refused.
- A published category can't move to scheduled while it has published products.
- Saving content as published/scheduled removes any redirect from its own URL (a new page at a renamed page's old URL was unreachable).
- `db:reset`/`db:seed` refuse Hostinger databases and production; the test helper refuses databases not named `ke_test`/`*_ke_test`. Pool idle timeout 15 s (below Hostinger's 20 s).
- Editors show an error toast when a save throws; slug/SKU/email duplicate-key races become field errors.
- List pages ignore bad `?page=` values and invalid dates instead of a 500.
- Forgot-password answers in the same time for known and unknown emails; expired rate-limit rows are pruned (login and cron); CSV export guards formulas after leading spaces; sessions are stamped with the app clock.
- Tests: new for all of the above.

### Next

- Phase 5: public data layer. It must treat only `status = published` (and not deleted, with a live parent category/page) as public, filter related ids for deleted/unpublished items, route coded pages by their DB slug, and tag product/page reads with the list tags too.
- On staging: the checks listed in docs/06 → "Check on staging", and the cron job.

### Open questions

- Enquiry retention period (docs/04).
- Resend account + verified sending domain.
- The old site's URL list for the redirects import.

## 2026-10-23 — Database moved from Turso (libSQL) to MariaDB/MySQL (branch `db-mysql-migration`)

### Done

- Schema ported to `drizzle-orm/mysql-core`; migrations regenerated from scratch (`0000_init.sql`). Driver `mysql2` replaces `@libsql/client`; `DATABASE_URL` (+ optional `DATABASE_POOL_SIZE`) replaces `TURSO_DATABASE_URL`/`TURSO_AUTH_TOKEN`.
- SQLite-only SQL rewritten: `RETURNING` → `$returningId()` / affected rows; upserts → `ON DUPLICATE KEY UPDATE`; `unixepoch()` → `UTC_TIMESTAMP(3)`; `json_tree`/`json_each` → `JSON_CONTAINS` + a TypeScript JSON walk; `db.run`/`db.all` → `db.execute`.
- Last-admin check and redirect writes lock the rows they read (`FOR UPDATE`).
- Kept compatible with Hostinger's MariaDB 11.8 (custom JSON column, shared collations, no MySQL-only JSON syntax).
- Local MySQL 8.4 LTS (official Oracle build) in `./.local-mysql`, no admin rights: `npm run mysql:setup | mysql:start | mysql:stop`. Optional MariaDB 11.8 `docker-compose.yml`. `db:reset` now drops and recreates the local database (localhost only).
- Tests: DB tests use a throwaway `ke_test_*` MySQL database per file (`TEST_DATABASE_URL`). New tests for the media "in use" check, the rate limiter (window, expiry, concurrency, SET-order guard), single-use reset tokens and case-sensitive redirect paths. 243 tests.
- Docs: CLAUDE.md, docs/00, 01, 04, 05, 06 (Hostinger database setup, Remote MySQL, local setup) and DECISIONS.md.
- Verified: `npm run check`, `npm run db:reset` (migrate + seed), sign-in and the dashboard, pages, products, categories, case studies, media (in-use list), enquiries, click log, redirects (case-sensitive add), users and a settings save.

- Ran the full suite against a temporary Hostinger test database (`11.8.9-MariaDB-log`): 243/243 pass, no SQL changes needed. Two test-helper fixes for a shared remote database (Hostinger closes idle connections after 20 s; ~1 s round trips): per-step connections, files one at a time, 30 s test timeout. Hostinger's server settings are recorded in docs/06.

### Next

- Create the staging/production databases in hPanel and set `DATABASE_URL` there.
- Decide whether to force strict `sql_mode` per connection (Hostinger's is non-strict, so over-long values are truncated instead of rejected).

## 2026-10-23 — Phase 4 slice 9 (Users) — Phase 4 complete

### Done

- Users list (admin only): search by name/email, role and status filters (active, invited = never signed in, deactivated), last sign-in, "You" marker.
- Invite: name, email, role. The account gets an unknown random password and the user is emailed a single-use "set your password" link (72 hours) on the existing reset page. Until Resend is configured the link is shown to the admin once, with a copy button.
- Edit: name, role, active. Deactivating signs the user out everywhere and voids their reset links; role changes apply on their next request.
- "Send password reset" / "Resend invite": voids the current password, signs them out, sends a fresh link (30 minutes, or 72 hours for invites); same show-once fallback.
- Safety: no deactivating or demoting yourself; the last active admin can't be demoted or deactivated (checked inside the write transaction); emails unique, case-insensitive; no hard delete.
- Audit for invite, edit and admin-triggered resets.
- Fixes: the sidebar list didn't scroll on short screens, so the footer covered the last links (Users); `SchemaForm` accepts actions that navigate (return nothing).
- Verified in the browser as admin (invite, duplicate email, link opens the set-password page, self-deactivation refused, resend, deactivate) and as editor (blocked).
- Tests: 233.

### Next

- Phase 4 gate report, then Phase 5: public data layer (typed published-only reads, cache tags, sitemap, robots, redirect middleware).

### Open questions

- Enquiry retention period (docs/04).
- Resend account + verified sending domain (until then invite/reset links are passed on by hand).
- The old site's URL list for the redirects import.

## 2026-10-23 — Phase 4 slice 8 (Redirects manager)

### Done

- Redirects list (admin only): search by path, filters for created by hand/automatically and 301/302, pagination, hits and last hit per redirect.
- New, edit and delete (with confirm). Old paths accept a full old-site URL and are reduced to the path; targets must be on this site (no open redirects); `/`, `/admin`, `/api`, `/_next` and `/media-local` can't be redirected.
- Hand-made redirects keep the table flat like slug changes: a target that redirects is followed to its final page, redirects into the old path are repointed, loops are refused on the field.
- Bulk import (paste or load a CSV/TSV): `old, new[, 301|302]` per line, header and comments skipped, every bad row listed by line number, all or nothing; existing redirects from the same path are replaced. For mapping the old site before cutover.
- Audit for create/update/delete and a new `import` action; `updateTag("redirects")` on every write.
- Shared: `SchemaForm` accepts `submitLabel`.
- Verified in the browser as admin (create, loop refused, import with errors then success, edit flattening, delete) and as editor (blocked).
- Tests: 229.

### Next

- Users screen (admin only): list, invite/create, role, deactivate, reset password. This completes Phase 4; then the Phase 4 gate report.

### Open questions

- Enquiry retention period (docs/04), e.g. delete after 24 months? Still open.
- The old site's URL list (a crawl or sitemap export) to build the import file before cutover.

## 2026-10-23 — Phase 4 slice 7 (Enquiries and click log)

### Done

- Enquiries inbox: search, status/type/date filters, pagination, new-count badge in the sidebar, detail with contact, reply-by-email and WhatsApp buttons, attribution (page, product, referrer, campaign), status and notes editing (audited), auto mark-as-read, CSV export (audited).
- New-enquiry email notification builder + sender (`ENQUIRY_NOTIFY_TO`), ready for the public form.
- WhatsApp & calls log: 30-day totals by type, top pages and products, filters, pagination, CSV export.
- Public click beacon `POST /api/leads/click` with origin check, validation, referrer stripping, rate limit.
- Shared: date-range filters in `ListFilters`, `toCsv`, `formatDateTime`, `pktDateStamp`, `export` audit action.
- Tests: 200.

### Next

- Phase 4 slice 8: Redirects manager (admin-only) — the last Phase 4 slice; then the Users screen.

### Open questions

- Enquiry retention period (docs/04) — e.g. delete after 24 months?

## 2026-10-23 — Phase 4 slice 6 (Categories and products)

### Done

- Categories: tree list with product counts, new, edit (parent, description, image, sort order, publish, SEO), guarded delete; slug changes redirect the category and its products.
- Products: list with search (title, SKU, brand), category (incl. extra categories), status, availability and featured filters; new; edit with basics, descriptions, features, images, PDF documents (new "document" picker mode), specifications, pricing panel with live "PKR min – max" preview, availability, CTA buttons (buy link URL only when needed), related products, featured, sort order; soft delete releasing the SKU.
- Publish rules, SKU uniqueness, category existence checks, redirects, audit, cache tags.
- Fixes: `emptyValueOf` now gives `null` for nullable strings (an empty optional URL failed validation); product counts per category were wrong (unqualified correlated subquery).
- Shared: `loadSeoContext` / `seoFormValues`, `formatPriceRange`, `listOtherTitles` for every entity.
- Tests: 176.

### Next

- Phase 4 slice 7: Enquiries inbox (status, CSV export, email notification) and WhatsApp/phone click log.

## 2026-10-23 — Phase 4 slice 5 (Case studies)

### Done

- Case studies list (search, status and featured filters, pagination), new (auto slug), edit, soft delete with confirm.
- Editor: all docs/02 fields incl. metrics, services, gallery, testimonial, related case studies, featured, sort order; date widget; SEO panel falls back to the summary live.
- Publish rules with field-level errors; alt-text rule; 301 on slug change once published; audit with exact column diff; `updateTag` for case-studies and case-study:{slug}.
- Fixes: session check now request-time only (removed `new Date()` prerender errors on every admin route); new-record form no longer receives a schema prop (crashed in production).
- Shared: `scheduleRule`, `NewRecordForm`, `PageBasics` title override, `listOtherTitles` for case studies.
- Tests: 163.

### Next

- Phase 4 slice 6: Product categories, then products.

## 2026-10-23 — Phase 4 slice 4 (Generic pages)

### Done

- Block catalogue for the 11 section types with labelled fields; blocks editor (add, reorder, duplicate, remove, collapse); relation picker for products, case studies and categories (`/api/admin/options`).
- New page flow (`/admin/pages/new`) with slug generated from the title; reserved and duplicate slugs rejected.
- Generic-page editor: parent page (one level), hero fields, sections, publish panel (incl. archived), SEO panel with parent-aware URL preview.
- Server: alt-text publish rule at any depth inside blocks, per-block rich-text sanitizing, 301s for published pages on slug/parent change (children included, chains flattened), soft delete with confirm (children moved to top level with redirects), audit and cache tags.
- Shared helpers: `publish-rules.ts` (media check, publishedAt, SEO columns), `ConfirmDeleteButton`, `slugify`, `emptyValueOf` honours `.default()`.
- Tests: 157.

### Next

- Phase 4 slice 5: Case studies.

### Open questions

- Reusing a deleted page's URL needs a partial unique index (schema change) — currently blocked with a clear message.

## 2026-10-23 — Phase 4 slice 3 (Coded-page editors)

### Done

- Tiptap rich-text widget used by every generated form; server-side `sanitize-html` for all rich-text fields.
- `EditorForm` shell (SchemaForm now builds on it) so editors combine generated fields with custom panels.
- Pages list (`/admin/pages`): search, status filter, pagination.
- Coded-page editor (`/admin/pages/[id]`): basics (title, slug with lock rules), content fields from `page-fields.ts`, publish panel (draft/published/scheduled), SEO panel with Google preview, counters and warnings (missing/short description, long title, duplicate title across the site, long slug, missing share image, noindex).
- Automatic 301 on slug change with chain/loop flattening; publish blocked while used images lack alt text; audit log with action (publish/unpublish/update) and diff; `updateTag` for pages, page:{slug}, redirects.
- Tests: 127 (sanitizer, SEO fallbacks/warnings, redirect chains on a real DB, media-id collection, PKT time).

### Next

- Phase 4 slice 4: generic pages (block editor for sections, create/delete with soft delete, reserved slugs, preview).

### Open questions

- Draft preview needs public templates (Phase 6); preview links will be added then.
- Scheduled publishing needs an external cron on Hostinger (docs/06).

## 2026-10-22 — Phase 4 slice 1–2 (Settings, Media library)

### Done

- Schema-driven form framework (`SchemaForm` + widgets: text, textarea, email, url, tel, number, select, checkbox, image picker, lists, nested/optional groups), unsaved-changes guard, nested server error mapping.
- Settings: `/admin/settings/[section]` for 9 sections, admin-only (page + action), validated, audited with field diffs, `updateTag("settings")`.
- Media: storage adapter (R2 / local), upload API with magic-byte sniffing, size/pixel caps, EXIF stripping, WebP variants; library with search, type and missing-alt filters, server pagination; detail page with alt text/caption, replace (same id), delete blocked while in use (incl. ids nested in JSON); picker dialog with search and inline upload, wired into Settings image fields.
- Seed generates real placeholder images through the upload pipeline; `db:reset` also clears local uploads.
- Tests: 105 unit tests (introspection, every field labelled, media key convention, mime sniffing).

### Next

- Phase 4 slice 3: coded-page field editors (Home, About, B2B, Contact, FAQs) with Tiptap rich text and the SEO panel.

### Open questions

- Cloudflare R2 bucket + API token + public URL (custom domain such as media.kitchenengineering.com.pk recommended).

## 2026-10-22 — Phase 3 (Auth and admin shell)

### Done

- Auth core (`src/lib/auth/`): argon2id hashing with bcrypt fallback, DB sessions with hashed tokens and sliding 7-day expiry, rotation on login, revocation on logout and password change/reset.
- Login rate limits (per IP and per email, DB-backed) and progressive lockout; generic errors; timing-equalised unknown-email path.
- Password reset: random single-use 30-minute tokens stored hashed, emailed via Resend (logged to console in dev).
- Account page with change-password (reference React Hook Form + Zod + Server Action pattern).
- `src/proxy.ts` gate + per-page/action/route checks; roles (admin/editor) with admin-only nav items hidden and blocked; `/api/admin/me` reference route with Origin check.
- Admin shell: sidebar (mobile disclosure), breadcrumbs, toasts, page header, empty/loading/error states, Phase 4 placeholder route.
- Baseline security headers; `/admin` noindex + `no-store`.
- `npm run admin:create` (generated password, `--reset` to rotate).
- Tests: 69 unit tests; browser + curl verification of the Phase 3 gate.

### Next

- Phase 4: dashboard CRUD, starting with Settings (awaiting go-ahead).

### Open questions

- Resend account + verified sending domain for reset and enquiry emails.
- Real admin users for the client (run `npm run admin:create` against the Turso DB once it exists).

## 2026-10-22 — Phase 2 (Data model)

### Done

- Constants for every enum in `src/config/constants.ts`.
- Drizzle schema (one file per entity in `src/db/schema/`): users, sessions, password_reset_tokens, rate_limits, settings, media, pages, case_studies, product_categories, products, product_extra_categories, enquiries, lead_events, redirects, audit_log. Shared content + SEO column groups.
- Indexes on slugs, status+published_at, FKs, deleted_at, enquiry status/date.
- Zod schemas for JSON columns (`src/lib/validation/`) and coded-page fields (`src/config/page-fields.ts`).
- Migration `0000_init`; `npm run db:seed` and `npm run db:reset` (local only) with sample content: 7 categories, 17 products, 3 case studies, 5 coded + 2 generic pages, settings, sample enquiries/lead events, one redirect.
- 44 Vitest unit tests for validation schemas and seed data.
- docs/01 and docs/02 updated for price ranges, CTA modes and lead tracking.

### Next

- Phase 3: auth and admin shell (awaiting go-ahead).

### Open questions

- Real contact details and brand guidelines.

## 2026-10-22 — Phase 0 + Phase 1 (Foundation)

### Done

- Phase 0: PROJECT block in CLAUDE.md filled; sitemap and content types approved.
- Next.js 16 (App Router, TS strict, Tailwind v4, ESLint, Prettier), `src/` structure per docs/05.
- Zod-validated env in `src/config/env.ts`; `.env.example`.
- Drizzle + libSQL client (`src/db/client.ts`), `drizzle.config.ts`, `db:generate` / `db:migrate` / `db:studio` scripts.
- `/api/health` checks the DB connection.
- `npm run check` = typecheck + lint + format check + tests + build.

### Next

- Phase 2: full schema, migrations, seed.

### Open questions

- Real contact details (WhatsApp, phone, address, email) — placeholders until supplied.
- Brand guidelines pending.
