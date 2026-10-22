# Decisions

Choices that would be painful to rediscover. Newest first. Format: date — decision — why — alternatives considered.

## 2026-10-22 — Ordered media/related ids stored as JSON arrays; extra categories as a join table

- **Why:** image galleries, documents and related items are always read as an ordered list with their parent, so JSON keeps order without a position column. Extra product categories are filtered on in listings, so they get a real join table (`product_extra_categories`) with an index.
- **Consequence:** no FK on ids inside JSON. The media "in use" check (docs/01) must search these columns with `json_each`, and deletes must tolerate dangling ids.

## 2026-10-22 — Settings stored one row per key, each validated by its own Zod schema

- **Why:** the dashboard edits settings in sections (general, contact, WhatsApp, navigation, analytics…); per-key rows keep writes small and audit diffs readable. Schemas live in `src/lib/validation/settings.ts`.

## 2026-10-22 — Coded-page fields defined as Zod schemas with `.meta({ label, widget })`

- **Why:** one source of truth for validation, TypeScript types and the generated admin form (docs/02 §A). Adding a field = editing `src/config/page-fields.ts`.

## 2026-10-22 — No users in the seed

- **Why:** password hashing (argon2id vs bcrypt) is an auth decision for Phase 3. The first admin will be created by a CLI script with a generated password (docs/04).

## 2026-10-22 — Next.js 16 with Cache Components enabled

- **Why:** default in `create-next-app` for Next 16; `use cache` + `cacheTag` + `revalidateTag` is exactly the tagged-caching model docs/01 asks for.
- **Consequence:** routes are dynamic only when they touch runtime data; DB-backed handlers call `connection()` or read inside `use cache` scopes. Read `node_modules/next/dist/docs/` before relying on older Next.js patterns.

## 2026-10-22 — Node 24 LTS (via nvm), `.nvmrc` = 24, engines `>=22 <25`

- **Why:** docs require 22.x or 24.x; the machine had Node 26 globally. Hostinger Node hosting offers 22/24.

## 2026-10-22 — Local dev DB is a libSQL file (`file:./local.db`)

- **Why:** no Turso credentials needed to build Phases 1–2; same driver and SQL dialect as Turso, so switching is an env change only. Separate Turso DBs (dev, production) come later per docs/04.
- **Note:** Turso databases can be moved to the client's own Turso account later (`turso db shell <db> .dump` → `turso db create --from-dump`), or the org can be shared/transferred.

## 2026-10-22 — Integer auto-increment primary keys

- **Why:** simplest with SQLite/libSQL, compact foreign keys, readable admin URLs. IDs in URLs are always re-authorized server-side (docs/04), so guessability is not a security boundary.
- **Alternative:** nanoid text ids — rejected, no need for client-generated or unguessable ids.

## 2026-10-22 — Rich text: Tiptap, stored as sanitized HTML

- **Why:** HTML is what the public site renders; sanitize on save and on render (docs/04).

## 2026-10-22 — Uploads go to Cloudflare R2 (S3-compatible)

- **Why:** Hostinger redeploys replace the app directory, so local disk is not durable for user uploads. `media.storage_key` holds the object key; public URL is derived from a configured base URL.

## 2026-10-22 — Product pricing: optional PKR price range instead of single price

- **Why:** client request. `price_display` is `range` (show `price_min`–`price_max`, still with enquiry CTA) or `on_request`. Supersedes the single `price` + `show|hide|on_request` in the original docs/02, which has been updated.
- **SEO:** when a range is shown, emit `Product` + `AggregateOffer` (lowPrice/highPrice, PKR); otherwise `Product` without offers.

## 2026-10-22 — WhatsApp leads are attributed via prefilled message + click log

- **Why:** client wants to know where a WhatsApp enquiry came from. The prefilled message includes the product/page name and URL; each click is also logged in `lead_events` (source page, product, referrer, UTM, hashed IP) so the dashboard can report it.

## 2026-10-22 — Dev-only `npm audit` findings accepted for now

- **Why:** all 9 current findings (esbuild dev server, braces/micromatch via eslint-config-next and drizzle-kit) are in build/dev tooling, not the runtime bundle. Re-review before launch (docs/04).
