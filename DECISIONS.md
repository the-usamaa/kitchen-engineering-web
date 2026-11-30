# Decisions

Choices that would be painful to rediscover. Newest first. Format: date — decision — why — alternatives considered.

## 2026-11-30 — Analytics are independent of indexing; tags load cookieless before consent (user's choice)

- **Decision:** the live site runs with `NEXT_PUBLIC_NOINDEX=false`; hiding it from search engines is only Settings → Search engines (like WordPress). The variable stays `true` on staging, which also keeps analytics off there. GA4 and Clarity are inline in the server HTML, including on the maintenance page, so setup checkers find them. With the cookie banner off in Settings everything is collected, ad storage included. With it on, they run consent-denied (no cookies) until the visitor chooses; accept allows analytics cookies, decline stops them loading, and ad storage stays denied.
- **Why:** with the tags injected only after consent, and switched off by the noindex variable, the platforms could not detect them.
- **Alternatives:** keep "nothing loads until accept" (not detectable); always ask for consent (not needed for a Pakistan audience, per the user).

## 2026-11-30 — Users can be deleted; the row is kept (user's choice)

- **Decision:** admins can delete another user (never themselves or the last active admin). It sets `users.deleted_at`, deactivates, replaces the password hash, swaps the email for `deleted-<id>@deleted.invalid` and removes sessions and reset links. Deactivate stays for temporary removal.
- **Why:** admins need to remove people, and past actions must still name them. Freeing the email lets the address be invited again.
- **Alternatives:** hard delete (no migration, but audit log and authorship lose the person).

## 2026-11-24 — Services are coded pages, not a content type; `_reference/` is the only home for source material

- **Decision:** the five service pages and `/services` are coded static pages (copy in `src/content/services.ts`), with only slug, status and SEO in the dashboard, like the other static pages. Testimonials are the new editable content type. Raw Flow output, zips, prototypes and SEO research live in `_reference/` (gitignored) and only compressed, used files go to `public/`.
- **Why:** services change rarely and carry carefully checked claims, so they stay in code review. Keeping source material out of the repo and out of the repo root avoids duplicates (zips beside extracted folders).
- **Alternatives:** a Services content type in the dashboard (more editable, more risk of unverified claims); keeping reference folders in the root (cluttered, easy to commit by mistake).

## 2026-11-18 — Release flow that never resets live data; uploaded images served from their pre-made WebP copies

- **Release:** `npm run release -- <staging|production>` runs checks, pushes, backs the target database up, applies additive migrations only and builds the zip. Code, database and uploads are separate: a deploy replaces only code. Reset, seed and content import are first-load tools and must not be used once a site has real data (docs/06, "Updating a live site safely").
- **Images:** a custom `next/image` loader (`src/lib/media/image-loader.ts`) maps uploaded images to the WebP copies made at upload (480/960/1600), instead of resizing in Next's optimizer on Hostinger's shared CPU. `/media` falls back to the next size up when a copy was never made. `/public` files use Next's optimizer with a one-year cache. The Hostinger CDN stays the only CDN.
- **Alternatives:** keep Next's optimizer for everything (request-time CPU, cache wiped on each deploy); an external image CDN (extra service, bill, DNS).

## 2026-11-17 — Case study story as `chapters` JSON plus a before/after pair

- **Why:** the approved design is photo-led, with one short line per big photo. Rich text sections do not give per-photo lines or a slider, so `chapters` (`{line, imageId}`, max 4) and `before_image_id` / `after_image_id` were added. Challenge, solution and results stay as rich text, folded at the bottom for search.
- **Placeholder photos:** the five sample projects use AI-generated images (Flow). They are tagged as samples in the changelog and must be replaced before launch (docs/07).

## 2026-11-15 — Homepage direction approved: prototype v3 (user's choice)

- **Approved:** `prototypes/ke-homepage-prototype.html` (gitignored), specified in `docs/superpowers/specs/2026-11-15-homepage-design.md`. Logo-over-blurred-film intro once per session, auto-hiding glass header, full-screen hero with one thin line and two buttons, sideways-scrolling categories, featured products with hover image swap, full-bleed service section, hover-index projects list, interactive "What are you setting up?" WhatsApp CTA, footer as a panel.
- **Why:** after three rounds (v1 dense and bold; v2 minimal but static, off-brand images; v3), the client wanted minimal text, thin type, more visuals and more interaction, with imagery that follows the brand deck (graphite steel, one crimson light, motion blur, grain).
- **Also settled:** type stand-ins (Chakra Petch 300 to 500 for headings and labels, replacing Sora on 2026-11-22; Inter for body) until the brand fonts are licensed; buttons use a bottom-up colour sweep with a rolling label; max width 1600 px; darker crimson `#d40000` for buttons (contrast).
- **Alternatives:** a catalogue-led or build-led single path (rejected for two equal paths); card grids in every section (rejected as repetitive); warm lifestyle photography (rejected as off-brand).
- **Still open:** real photography and film, font licences, tagline sign-off, contact details, `/b2b` vs `/services` naming.

## 2026-10-24 — Media in a folder on the Hostinger account; email over Hostinger SMTP (user's choice)

- **Media:** uploads go to `MEDIA_DIR`, an absolute path on the Hostinger account outside the deployed app (`/home/u217069425/ke-media/<env>`), served by the app at `/media/<key>` with immutable caching, so the Hostinger CDN caches them. In production, if it isn't set or writable, every request answers 500 and the runtime log says why (`src/instrumentation-node.ts`). The route was `/media-local`; URLs are built from stored keys, so nothing in the database changes.
- **Why:** each deploy replaces the app's folder (seen on staging), so storage must live outside it. R2 was the other option, but a production R2 bucket needs a custom domain, which Cloudflare only allows when the domain's DNS is on Cloudflare; `r2.dev` is rate-limited and not for production. Moving DNS would touch the live site and Google Workspace mail. A Hostinger folder needs no extra service, bill or key, and is covered by the account's backups. Cost: the plan's shared disk and inode quota.
- **Email:** Nodemailer over SMTP with a Hostinger Email sending mailbox (`SMTP_*`, `EMAIL_FROM`) replaces Resend's API. Same reasoning: one provider fewer; the domain's SPF already authorises Hostinger (WordPress sends through it). Inboxes stay on Google Workspace. Needs Hostinger's DKIM record on the domain.
- **Removed:** R2 (`aws4fetch`, `MEDIA_STORAGE`, `R2_*`) and Resend (`EMAIL_API_KEY`). One way per job (docs/06 → One tool per job).
- **Not yet verified on the server** (no redeploy until the site is finished): that the app may write to `/home/u217069425/ke-media/…`, that an upload survives a redeploy, and that outbound SMTP on 465 is open. docs/06 lists the checks for the first deploy.
- Supersedes the R2 part of the 2026-10-22 media entry below.

## 2026-10-24 — Staging deploys by archive upload, from `main`

- **Why:** GitHub can't be linked to this Hostinger account, so staging (`staging.kitchenengineering.com.pk`) is a Node.js app built from an uploaded zip. The account also hosts the client's live WordPress site: staging has its own website folder, database and user, and nothing touches the live site.
- **Allowlist archive:** `npm run deploy:zip` (`scripts/deploy/build-zip.sh`) copies only what `npm install` + `next build` need (`package.json`, lockfile, `.nvmrc`, Next/TS/PostCSS config, `src/`) from the last commit via `git archive`, so untracked files (`.env.local`, test logins, uploads) can't slip in. Tests, `src/test/` and the database CLI (migrations, seed, reset, create-admin: run from a Mac against the remote DB) are stripped.
- **Kept off the server on purpose:** AI and project-instruction files (`CLAUDE.md`, `AGENTS.md`, `DECISIONS.md`, `CHANGELOG.md`, `docs/`, `.claude/`, `.agents/`, `skills-lock.json`), `graphify-out/`, local MySQL and Docker tooling. They hold internal notes and process, are useless at runtime, and the code only mentions `docs/` in comments.
- **Checks in the script:** it fails and deletes the zip if any excluded name, any value from local `.env*` files, or a credential-shaped string (private key, `mysql://user:pass@`, Resend key) is inside.
- **Webpack, one worker on Hostinger:** the server builds with `npm run build:hostinger` (`NEXT_BUILD_CPUS=1 next build --webpack`). Turbopack's separate PostCSS process dies in Hostinger's build sandbox, and Next's default of one build worker per CPU (56 there) is killed with SIGABRT (first staging builds, 2026-10-24). Local builds keep Turbopack; both built and served the same pages locally.
- **Alternatives:** GitHub auto-deploy (not possible here); a denylist zip of the working tree (one forgotten pattern ships a secret).

## 2026-10-24 — Static pages: coded, SEO-only in the dashboard (user's choice)

- **All static pages are coded** (Home, About, B2B, Contact, FAQs, Privacy, Terms): layout and copy live in `src/components/site/pages/` and `src/content/`. The dashboard edits only each page's name, slug, status and SEO. Replaces the per-page field config (`page-fields.ts`), generic pages and the block editor, which were removed (migration `0003`).
- **Why:** these pages are designed one by one and rarely change; dashboard fields added a schema, form and validation per page for copy the developer edits anyway. SEO is what the client needs to tune.
- **Kept:** editable slug (admin only, 301) and draft/published/scheduled (user's choice), so the `pages` row still decides whether a URL is live; `/[slug]` resolves the row and renders `CODED_PAGES[key]`.
- **Migration 0003:** the generic Privacy/Terms rows become `privacy`/`terms` coded rows; every other generic page is deleted, and any that was ever published answers 410 (redirects into it too). Fresh databases get all seven rows from seed.
- **Location pages:** a separate content type later, not pages.
- Supersedes the 2026-10-23 "Generic pages" and 2026-10-22 "Coded-page fields" entries below.

## 2026-10-23 — Phase 5: public data layer

- **Statuses are decided in the proxy, not the page.** With Cache Components a page's static shell streams first with a 200, so a page calling `notFound()` can only produce a soft 404 (200 + noindex) and `permanentRedirect()` only a client-side redirect. Next.js's documented answer is to check in Proxy. The proxy runs the redirect lookup, then `resolvePublicPath()` (one indexed query) and rewrites missing content to `/page-not-found`, which calls `notFound()` at prerender and is served as a static 404. Pages still call `notFound()` as a fallback for the instant between check and render. Alternatives: `generateStaticParams` for everything (needs the DB at build, unknown URLs still soft-404), or a dynamic root layout (no static shell anywhere, admin included).
- **Deleted content → 410 via the redirects table** (user's choice): one lookup in the proxy covers 301/302/410. Only content that was ever published gets a row; never-published drafts just 404.
- **Redirect lookup per request, no in-memory map** (user's choice): edits apply immediately; the proxy is bundled apart from the app, so it can't share the app's tag cache anyway. The two proxy queries run one after the other so a request uses one pooled connection (Hostinger: 500 connections/hour per user).
- **No database at build time:** public routes are request-time (`instant = false` on the public layout; `connection()` where a page has no params), and their reads are `use cache` entries, so repeat requests come from memory. A deploy never fails because the build can't reach MariaDB, and nothing is baked stale into a build. Revisit static shells in Phase 7 if Lighthouse needs them.
- **Proxy decides on path shape, not route files:** content positions must match the slug pattern; file-like paths (`.html`, `.php`) without a redirect are 404s; listing pages and unknown shapes are left to Next.js. Paging past the last page is still a soft 404 (rare, harmless).
- **One "public" rule** (`isLive`) and parent liveness enforced on read (a sub-category under an unpublished parent hides its products), so a write-side gap can't leak drafts.
- **schema_override is edited as JSON text** and parsed on save (`parseSchemaOverride`); it is merged over the page's main entity, never replaces the graph, and can't change `@id`/`@context`. Rendered with `<` escaped, so editors (not only admins) may use it.
- **Listing pages get a Settings section** instead of hard-coded headings; `LISTING_FALLBACK_TITLES` only covers an empty field.
- **Deferred:** draft preview (Phase 6, with templates); 410 page and 404 page design (Phase 6); sitemap split past ~500 URLs; the proxy's DB pool sharing a process with the app's pool is to be watched on staging.

## 2026-10-23 — Pre-Phase-5 review fixes

- **Scheduling:** a cron route with a bearer secret (`CRON_SECRET`), not a read-time "scheduledFor ≤ now" rule, because the publish flips `status` and stamps `publishedAt`, which later slug changes rely on to add 301s. A past time is refused only when newly chosen; an overdue stored time publishes on save (as of that time), so a late job never locks editors out. Alternative: Vercel-style cron (not on Hostinger).
- **Scheduled counts as live for the category rule:** a category with published products can't move to scheduled (its products would sit behind an unpublished category page).
- **Live content wins over redirects:** saving a record as published or scheduled deletes any redirect from its own URL (e.g. left by an earlier rename). Manual redirects created later still take precedence; that's an admin's deliberate choice.
- **Client IP:** only the right-most `X-Forwarded-For` entry (the one Hostinger appends) is trusted. Taking the left-most let anyone pick their rate-limit key.
- **Forgot password:** the token and email are created in `after()`, so known and unknown emails answer in the same time.
- **Unique-index races:** checks stay as friendly pre-checks; a duplicate-key error on the write (`ER_DUP_ENTRY`) becomes the same field error (`withUniqueFields`).
- **Rich-text columns are MEDIUMTEXT:** 50,000 characters can exceed TEXT's 65,535 bytes in utf8mb4, and Hostinger's non-strict `sql_mode` truncates silently.
- **Destructive scripts:** `db:reset`/`db:seed` refuse Hostinger-named databases and `NODE_ENV=production`; the test helper only wipes databases named `ke_test`/`*_ke_test`.
- **Deferred, with reasons:**
  - `schema_override` (docs/03) editing → Phase 5, with the JSON-LD output it overrides.
  - Draft preview (docs/01) → Phase 5/6, needs the public templates.
  - "Missing alt text" warning in the SEO panel → not needed: publishing is already blocked without alt text.
  - Categories list search/filter/pagination → fine at ~7–20 categories; add if the tree grows past ~50.
  - CSP and HSTS headers → Phase 7 hardening (CSP needs the final third-party list: GA4, Clarity, Turnstile, Maps).
  - Login lockout per email can be triggered by anyone who knows an admin email (the usual trade-off for brute-force protection); admins can still reset by email link.
  - Dev may sign itself out after a password change only if app and DB clocks differ: fixed by stamping sessions with the app clock.

## 2026-10-23 — Database: MariaDB on Hostinger instead of Turso (supersedes the libSQL entries below)

- **Why:** Hostinger's plan already includes MySQL-compatible databases (`11.8.9-MariaDB-log`), with backups in hPanel. Dropping Turso removes one external service, account and bill, and the DB sits next to the app instead of across the internet. No production data existed, so migrations were regenerated from scratch.
- **Driver/dialect:** `drizzle-orm/mysql2` with a small pool (`DATABASE_POOL_SIZE`, default 5; Hostinger caps connections per user). One env var, `DATABASE_URL`, replaces `TURSO_DATABASE_URL`/`TURSO_AUTH_TOKEN`.
- **Local engine is MySQL 8.4, production is MariaDB 11.8.** MariaDB publishes no macOS builds outside Homebrew, which isn't an option on this Mac, so local dev uses Oracle's official MySQL 8.4 LTS tarball run without admin rights (`scripts/local-mysql`). A MariaDB 11.8 `docker-compose.yml` is the optional exact match. The code sticks to what both engines share:
  - **JSON:** MariaDB's JSON is LONGTEXT and comes back as a string, so a custom `json()` column (`columns.ts`) parses strings; drizzle's own `json()` would hand raw text to the app on Hostinger. Array lookups use `JSON_CONTAINS` (not MySQL-only `MEMBER OF`); no `->`/`->>`.
  - **Collations:** only `utf8mb4_bin` / `ascii_bin` are named (both engines have them). Never `mysqldump` local data into Hostinger: MySQL's default collation names don't exist in MariaDB.
  - **Write conflicts:** MariaDB 11.8 has `innodb_snapshot_isolation` on, so a transaction that writes a row changed after its snapshot fails instead of overwriting. Check-then-write transactions (last admin, redirect chain flattening) lock what they read with `SELECT … FOR UPDATE`, which also closes the write-skew gap SQLite's single writer used to hide.
  - Verified on both: local MySQL 8.4 and a Hostinger test database (`11.8.9-MariaDB-log`, 243/243 on 2026-10-23). Hostinger runs `READ-COMMITTED`, a non-strict `sql_mode` and a 20 s `wait_timeout` (docs/06).
- **Types:** `int` auto-increment ids (not `serial`, which is BIGINT UNSIGNED and would mismatch the `int` FKs); `boolean` (tinyint); `datetime(3)` in UTC (connection `time_zone = '+00:00'`, defaults `CURRENT_TIMESTAMP(3)`), not `timestamp` (2038 limit, time-zone conversion); short machine values as `varchar(32)` typed by the `as const` lists rather than `ENUM`, so a new status needs no migration.
- **Lengths and case:** indexed text is `varchar` (slugs 200, emails 254, paths 500, all within the utf8mb4 3072-byte index limit). Default `_ci` collation is fine for slugs and emails (both stored lowercase), but redirect paths keep their case, so `from_path`/`to_path` are `utf8mb4_bin`: otherwise `/About` and `/about` would collide. SHA-256 hex columns are `char(64) ascii_bin`.
- **No `RETURNING`:** inserts read ids with `$returningId()`; `consumeResetToken` is a conditional update checked by `affectedRows`, then a read, in one transaction; the rate limiter is `INSERT … ON DUPLICATE KEY UPDATE` plus a read in the same transaction. Drizzle emits the SET list in schema column order and MySQL assigns left to right, so `rate_limits.count` must stay declared before `reset_at` (a test fails otherwise).
- **Media "in use":** there is no `json_tree`, so ids nested in page fields/sections and settings are found by walking the JSON in TypeScript with `MEDIA_ID_KEY` (`src/lib/media/references.ts`); FK columns and id arrays stay in SQL. Pages and settings are small tables. The regex is now the only copy of the convention.
- **Tests:** DB tests get a throwaway `ke_test_*` database per file from `TEST_DATABASE_URL` (`src/test/mysql.ts`) instead of a temporary SQLite file, so `npm run test` needs local MySQL running.
- **Alternatives:** stay on Turso (one more service, remote latency from Hostinger); Homebrew MariaDB locally (not wanted on this Mac); Docker MariaDB as the default (no Docker here; kept as the documented option).

## 2026-10-23 — Users screen

- **Invites, not admin-set passwords:** new users get a random password nobody knows and a single-use set-password link (72 h), reusing the reset token table and page. Admins never see or choose another person's password (docs/04).
- **Show-once fallback:** while Resend isn't configured, the link is returned to the admin once (never stored readable) so onboarding isn't blocked. Once `EMAIL_API_KEY`/`EMAIL_FROM` are set, links only go by email.
- **Lock-out protection:** self-deactivation/demotion is refused in the action; "at least one active admin" is enforced in the same transaction as the write so two admins demoting each other at once can't both succeed.
- _Superseded 2026-11-30 (users can be deleted):_ **Deactivate, never delete:** keeps audit history attributable (`audit_log.user_id`); sessions and reset links are deleted on deactivation, and the session check already rejects inactive users.
- **Admin reset voids the old password** (random hash + `replacePassword`, which also revokes sessions), so a suspected-compromised account is locked immediately.

## 2026-10-23 — Redirects manager

- **Paths are normalised on save** (`normalizeRedirectPath`): site-relative, no query or fragment, no trailing slash except `/`, case kept. The Phase 5 middleware must normalise request paths the same way (strip the trailing slash) before looking them up.
- **Targets are on-site only.** A full URL is accepted only for the old/new site hosts and is stored as a path. This rules out open redirects (docs/04); an off-site target can be added later as an explicit admin-only option if the client needs one.
- **Flat table invariant:** every write (slug change, hand-made, import) leaves no chains and no loops, so the middleware needs a single lookup. Editing an automatic redirect turns it into a hand-made one.
- **Import is all or nothing**, validated twice (row syntax, then loops inside a transaction) and capped at 2,000 rows per run. Errors list every bad line because the generated form shows only one message per field.
- **Delete is a hard delete**: redirects are configuration, not content, and the audit log keeps the deleted row.
- **Phase 5 note:** a redirect can shadow a live URL (e.g. one from `/products`). Decide in the middleware whether live content wins, or warn in the dashboard once public path resolution exists.

## 2026-10-23 — Enquiries inbox and click log

- **Inbox:** editors and admins can triage (status new/read/replied/spam, internal notes). No delete from the dashboard: spam is a status; a retention job can purge old rows later (docs/04 retention policy still to agree with the client). Opening a "new" enquiry marks it read via a client effect, so prefetches and crawls of the page never change data.
- **Exports:** CSV with UTF-8 BOM and spreadsheet formula neutralising (cells starting with = + - @ get an apostrophe). Each export is audited (`export` action) because it contains personal data.
- **Notifications:** `notifyNewEnquiry()` emails `ENQUIRY_NOTIFY_TO` (fallback: Settings → Contact email) a plain-text summary with source and campaign. The subject is built from collapsed, control-character-free text so form input can't inject headers. Wired to the public form in Phase 5/6.
- **Click beacon** `POST /api/leads/click`: public, same-origin only, accepts a site _path_ (never a URL), a product id kept only if the product is live, a referrer reduced to origin + path, and UTM fields. 60 clicks/hour per hashed IP; over-limit requests still answer 204 so beacons don't retry. No personal data is stored.

## 2026-10-23 — Catalogue: categories and products

- **Categories:** two levels (parent must be top-level; a parent can't become a child). URL `/products/{slug}`. A published category's slug change redirects the category and every published product under it. Unpublishing is refused while it has published products; delete is refused while it has sub-categories or products whose primary category it is (extra-category links are dropped on delete).
- **Products:** URL `/products/{primary-category}/{slug}`; slug or primary-category changes of a published product add a 301 (chains flattened). Publishing needs ≥ 1 image, a short description, alt text on every image, and a published primary category. Extra categories exclude the primary; related products exclude self.
- **Pricing:** whole PKR; `range` shows "PKR min – max" (max optional = single price) with an enquiry button; `on_request` hides the price. The external URL is only kept for `buy_link`.
- **SKU:** optional, unique among products; released (set to null) on soft delete so a replacement can reuse it.
- **Drizzle gotcha:** columns are unqualified in single-table queries, so correlated subqueries are written with explicit table names (the product count per category compared products with themselves before).

## 2026-10-23 — Session checks always run at request time

- `getCurrentSession()` starts with `await connection()`. With partial prefetching on, Next.js pre-renders authenticated routes with cookies available, and the session check's `new Date()` comparisons then error during that pre-render. The admin is fully dynamic, so nothing is lost.

## 2026-10-23 — Client forms get schemas by key, never as props

- Zod schemas are class instances and cannot cross the Server→Client boundary. Server pages pass a string (`<NewRecordForm kind="caseStudy" />`) and the client component looks up schema + Server Action. (Found when a refactor passed a schema prop and the page crashed in production.)

## 2026-10-23 — Case studies

- Same editor pattern as pages: `caseStudyContentSchema` (labelled fields) + publish panel + SEO panel (description falls back to the live summary).
- Publish rules (docs/02): summary, featured image, at least one of challenge/solution/results; every used image needs alt text. Errors are attached to the fields.
- 301 on slug change once published (`/case-studies/{slug}`); soft delete keeps the slug reserved; a case study is never related to itself (filtered on save).
- `galleryIds` is checked by column in the media "in use" query, so the naming-convention test lists it as an explicit exception.

## 2026-10-23 — Generic pages: block editor, nesting, soft delete _(superseded 2026-10-24: removed)_

- **Blocks:** each block type's Zod schema carries form metadata (`BLOCK_SCHEMAS`); the "blocks" widget only manages the list (add from catalogue, reorder, duplicate, remove, collapse) and generates each block's fields. Collect-media-ids and the rich-text sanitizer recurse into blocks by type.
- **Relations:** blocks that reference other records (products, case studies, categories) use a "relation" widget fed by `/api/admin/options` (admin-authenticated). Ids are stored; public reads filter to published records.
- **Nesting:** one level (`/parent/child`). A page with children can't get a parent; deleting a parent moves children to the top level.
- **Redirects:** only pages that were ever published get 301s on slug/parent change, including their children's URLs; chains are flattened.
- **Soft delete:** sets `deleted_at` and `status = archived`; the slug stays reserved (unique index covers deleted rows) so the old URL can answer 410. Open question for the client: allow reusing a deleted page's URL (needs a partial unique index migration).
- **Phase 5 note:** the redirect middleware must answer 410 when a redirect target is soft-deleted content.

## 2026-10-23 — Rich text: Tiptap v3 (StarterKit subset) + sanitize-html on save

- **Editor:** paragraphs, H2/H3, bold, italic, lists, blockquote, links, undo/redo. Code, strike and underline are disabled so the editor can only produce what the sanitizer allows. Client-only render (`immediatelyRender: false`).
- **Sanitizer:** `sanitize-html` (pure Node, no jsdom) with the same allow-list; links limited to http(s)/mailto/tel, `rel="noopener noreferrer"` forced on new-tab links. Every content Server Action runs `sanitizeRichTextFields(schema, value)`, which finds rich-text fields by schema metadata at any depth. Output is sanitized again at render (Phase 6) per docs/04.

## 2026-10-23 — Coded-page slugs and redirects

- Editors cannot change a coded page's slug; admins can (server-enforced). Home is always `/`.
- A slug change writes a 301 in the same transaction and flattens chains: redirects to the old path are repointed to the new one, and a redirect from the new path is removed (no loops). Covered by a test against a real migrated database (SQLite then, MySQL since the MariaDB switch).
- Slugs may not use route-owned paths (`ROUTE_RESERVED_SLUGS`).

## 2026-10-23 — Publish rules and scheduling

- Publishing (or scheduling) is refused while any image used by the record — at any depth, plus the share image — lacks alt text or no longer exists.
- Scheduled times are entered and shown in Pakistan time (UTC+5, no DST). Flipping scheduled → published is done by Hostinger's cron calling `POST /api/cron/publish-scheduled` (docs/06); see 2026-10-23 "Pre-Phase-5 review fixes".

## 2026-10-22 — One schema-driven form for every dashboard editor

- **Why:** docs/02 wants coded-page forms generated from field config; settings and media use the same machinery. Zod schemas carry `.meta({ label, widget, help, itemLabel })` (`src/lib/forms/meta.ts`); `SchemaForm` walks them (`src/lib/forms/introspect.ts`) and the server validates with the identical schema. Widgets are inferred from types when not given.
- **Details:** all leaf inputs are controlled (`useController`), so list add/remove/reorder works for string lists too (RHF `useFieldArray` only supports objects). Nested server errors map back by dotted path (`fieldErrorsFromZod`). Unsaved-changes guard covers tab close and in-app link clicks.

## 2026-10-22 — Media storage: R2 via aws4fetch; local folder in development

- _Superseded (2026-10-24): media now lives in `MEDIA_DIR` on the Hostinger account; R2 and aws4fetch were removed._
- **Why aws4fetch:** R2 needs only signed PUT/DELETE; aws4fetch (~10 KB, no deps) does SigV4 signing instead of the multi-MB AWS SDK.
- **Local:** `MEDIA_STORAGE=local` writes to `./.uploads` (gitignored), served by `/media-local/[...key]` with a locked-down CSP; the route 404s when storage is R2.
- **Keys:** `media/YYYY/MM/<random>.<ext>`; a replace writes new keys and then deletes old objects, so objects can be cached immutably for a year.

## 2026-10-22 — Upload rules

- Allow-list by magic bytes: JPEG, PNG, WebP, AVIF, PDF. **SVG rejected** (docs/04 allows "sanitized or rejected"; rejecting removes a script-injection vector). Images ≤ 10 MB and ≤ 50 MP; PDFs ≤ 20 MB.
- Images are auto-rotated and re-encoded with sharp, which strips EXIF/GPS. WebP variants at 480/960/1600 px (only below the original width) are generated at upload so the site never resizes at request time (docs/06). AVIF variants skipped: slow to encode on shared hosting, marginal gain over WebP.
- `experimental.proxyClientMaxBodySize = "21mb"`: the proxy buffers request bodies and would otherwise truncate uploads over 10 MB.

## 2026-10-22 — Media "in use" check relies on a key-naming convention

- _Superseded in part (2026-10-23, MariaDB): the JSON is now walked in TypeScript, the key convention is unchanged._ Media ids inside JSON (page fields, sections, settings) are found with `json_tree`, matching keys like `…ImageId`, `…imageIds`, `logo…Id`, `iconId`, `faviconId`, `documentIds` (`MEDIA_ID_KEY`). A unit test fails if any image field breaks the convention. Media is hard-deleted (file + row) only when unused; content types keep soft delete.

## 2026-10-22 — Passwords: argon2id via @node-rs/argon2, bcryptjs fallback

- **Why:** docs/01 asks for argon2id, bcrypt cost ≥ 12 if unavailable. `@node-rs/argon2` ships prebuilt binaries (no node-gyp on Hostinger); if it fails to load, new hashes use `bcryptjs` (pure JS) at cost 12. Verification dispatches on the hash prefix, and bcrypt hashes are upgraded to argon2id on next login.
- **Params:** OWASP baseline m=19 MiB, t=2, p=1.

## 2026-10-22 — Database sessions with hashed tokens, sliding 7-day expiry

- **Why:** revocable on logout/password change (docs/04), unlike stateless JWTs. Cookie carries a 256-bit random token; `sessions.id` is its SHA-256, so a DB leak exposes no usable tokens. Cookie is `__Host-ke_session` in production (Secure, HttpOnly, SameSite=Lax, Path=/).
- **Sliding:** DB expiry extends once past halfway; the proxy refreshes the cookie Max-Age on GET requests only, so it never races a Server Action that rotates or clears the cookie (a bug found in testing).
- **Lockout:** 5 free failures, then 1 min doubling to a 1 h cap; plus DB-backed rate limits per IP (20/15 min) and per email (10/15 min). One generic error message for every failure.

## 2026-10-22 — Defence in depth for admin access

- `src/proxy.ts` only checks a cookie exists (redirect/401). Every admin page calls `requireUser()`, every Server Action `authorizeAction()`, every admin Route Handler `authorizeApiRequest()` (also checks Origin on unsafe methods).
- Session reads sit inside `<Suspense>` (required by Cache Components); no `use cache: private` for the user, so a deactivated user loses access on the next request.

## 2026-10-22 — Admin referrer policy `same-origin`, not `no-referrer`

- **Why:** `no-referrer` makes browsers send `Origin: null` on form posts, which Next.js Server Action CSRF checks reject — breaking no-JS submissions. `same-origin` still keeps reset tokens out of outbound Referer headers.

## 2026-10-22 — Tailwind via `@tailwindcss/postcss` instead of `@tailwindcss/turbopack`

- **Why:** the `create-next-app` default (`@tailwindcss/turbopack` loader rule) produced a production build with stale CSS (old tokens, missing new classes) until `.next` was deleted. The standard PostCSS setup rebuilt correctly in repeated tests.

## 2026-10-22 — `@hookform/resolvers` pinned to v5

- **Why:** v6 declares conflicting optional peers (`effect@3` vs `effect@4`) that npm cannot resolve; v5 supports Zod 4.

## 2026-10-22 — Known Next.js 16.4.2 dev-mode bug

- In `next dev` only, a no-JS (pre-hydration) form post that re-renders a page calling `cookies()` throws an `InvariantError` from `makeUntrackedCookiesWithDevWarnings`. Production builds handle the same request correctly (verified). Revisit on Next upgrades.

## 2026-10-22 — Ordered media/related ids stored as JSON arrays; extra categories as a join table

- **Why:** image galleries, documents and related items are always read as an ordered list with their parent, so JSON keeps order without a position column. Extra product categories are filtered on in listings, so they get a real join table (`product_extra_categories`) with an index.
- **Consequence:** no FK on ids inside JSON. The media "in use" check (docs/01) must search these columns with `json_each`, and deletes must tolerate dangling ids.

## 2026-10-22 — Settings stored one row per key, each validated by its own Zod schema

- **Why:** the dashboard edits settings in sections (general, contact, WhatsApp, navigation, analytics…); per-key rows keep writes small and audit diffs readable. Schemas live in `src/lib/validation/settings.ts`.

## 2026-10-22 — Coded-page fields defined as Zod schemas with `.meta({ label, widget })` _(superseded 2026-10-24: pages have no fields; the same machinery still drives settings, case studies and catalogue)_

- **Why:** one source of truth for validation, TypeScript types and the generated admin form (docs/02 §A). Adding a field = editing `src/config/page-fields.ts`.

## 2026-10-22 — No users in the seed

- **Why:** password hashing (argon2id vs bcrypt) is an auth decision for Phase 3. The first admin will be created by a CLI script with a generated password (docs/04).

## 2026-10-22 — Next.js 16 with Cache Components enabled

- **Why:** default in `create-next-app` for Next 16; `use cache` + `cacheTag` + `revalidateTag` is exactly the tagged-caching model docs/01 asks for.
- **Consequence:** routes are dynamic only when they touch runtime data; DB-backed handlers call `connection()` or read inside `use cache` scopes. Read `node_modules/next/dist/docs/` before relying on older Next.js patterns.

## 2026-10-22 — Node 24 LTS (via nvm), `.nvmrc` = 24, engines `>=22 <25`

- **Why:** docs require 22.x or 24.x; the machine had Node 26 globally. Hostinger Node hosting offers 22/24.

## 2026-10-22 — Local dev DB is a libSQL file (`file:./local.db`)

_Superseded 2026-10-23: MariaDB on Hostinger, MySQL 8.4 locally (entry at the top)._

- **Why:** no Turso credentials needed to build Phases 1–2; same driver and SQL dialect as Turso, so switching is an env change only. Separate Turso DBs (dev, production) come later per docs/04.
- **Note:** Turso databases can be moved to the client's own Turso account later (`turso db shell <db> .dump` → `turso db create --from-dump`), or the org can be shared/transferred.

## 2026-10-22 — Integer auto-increment primary keys

- **Why:** simplest with SQLite/libSQL (still true on MySQL/MariaDB, as `int` auto-increment), compact foreign keys, readable admin URLs. IDs in URLs are always re-authorized server-side (docs/04), so guessability is not a security boundary.
- **Alternative:** nanoid text ids — rejected, no need for client-generated or unguessable ids.

## 2026-10-22 — Rich text: Tiptap, stored as sanitized HTML

- **Why:** HTML is what the public site renders; sanitize on save and on render (docs/04).

## 2026-10-22 — Uploads go to Cloudflare R2 (S3-compatible)

- _Superseded (2026-10-24): media now lives in `MEDIA_DIR` on the Hostinger account; R2 and aws4fetch were removed._
- **Why:** Hostinger redeploys replace the app directory, so local disk is not durable for user uploads. `media.storage_key` holds the object key; public URL is derived from a configured base URL.

## 2026-10-22 — Product pricing: optional PKR price range instead of single price

- **Why:** client request. `price_display` is `range` (show `price_min`–`price_max`, still with enquiry CTA) or `on_request`. Supersedes the single `price` + `show|hide|on_request` in the original docs/02, which has been updated.
- **SEO:** when a range is shown, emit `Product` + `AggregateOffer` (lowPrice/highPrice, PKR); otherwise `Product` without offers.

## 2026-10-22 — WhatsApp leads are attributed via prefilled message + click log

- **Why:** client wants to know where a WhatsApp enquiry came from. The prefilled message includes the product/page name and URL; each click is also logged in `lead_events` (source page, product, referrer, UTM, hashed IP) so the dashboard can report it.

## 2026-10-22 — Dev-only `npm audit` findings accepted for now

- **Why:** all 9 current findings (esbuild dev server, braces/micromatch via eslint-config-next and drizzle-kit) are in build/dev tooling, not the runtime bundle. Re-review before launch (docs/04).
