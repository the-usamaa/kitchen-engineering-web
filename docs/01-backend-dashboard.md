# 01 — Backend and Admin Dashboard

## Principles

- One source of truth: the database. The dashboard edits it; the public site reads it.
- Server Components and Server Actions/Route Handlers for all data access. No DB access from client components.
- Every mutation: authenticate → authorize → validate (Zod) → write → revalidate tags → audit log.

## Core tables (Drizzle)

Database: MariaDB on Hostinger (MySQL 8.4 locally); schema in `src/db/schema`, written so it runs on both (see DECISIONS.md, 2026-10-23 MySQL entry). Conventions: `int` auto-increment ids, `datetime(3)` UTC timestamps, JSON via the shared `json()` column in `columns.ts`, short machine values as `varchar` (not ENUM), and `varchar` with explicit lengths for anything indexed.

Use snake_case columns, integer primary keys or nanoid text ids (pick one, stay consistent), `created_at`, `updated_at` on everything.

- `users` — email (unique), password_hash, role (`admin` | `editor`), active, last_login_at, deleted_at (deleted users keep their row; see DECISIONS.md)
- `sessions` — id, user_id, expires_at, ip, user_agent
- `settings` — key/value JSON (site name, logo media id, contact details, social links, default SEO, analytics ids, header/footer nav)
- `media` — id, url/path, filename, mime, size, width, height, alt_text, caption, created_by
- `pages`, `case_studies`, `products`, `product_categories` — see docs/02
- `enquiries` — type (`general`|`product`|`b2b`), name, email, phone, company, city, message, status (`new`|`read`|`replied`|`spam`), notes (internal), plus attribution: source_page, referrer, utm_source/medium/campaign, product_id (nullable), ip_hash
- `lead_events` — type (`whatsapp_click`|`phone_click`|`email_click`) plus the same attribution columns; records leads that leave the site
- `password_reset_tokens`, `rate_limits` — support tables for auth and public-form rate limiting
- `redirects` — from_path (unique), to_path, status_code (301/302), hits
- `audit_log` — user_id, action, entity, entity_id, diff JSON, created_at

## Shared content columns (all content types)

`id, slug (unique per type), status (draft|published|scheduled|archived), published_at, scheduled_for, deleted_at (soft delete), author_id`, plus the SEO group from docs/03.

## Dashboard requirements

- Route group `/admin` with its own layout; excluded from sitemap and `noindex`.
- List screens: search, status filter, sort, pagination (server-side), bulk actions where useful.
- Forms: React Hook Form + Zod, same Zod schema reused on the server. Autosave-draft is optional; unsaved-changes warning is required.
- Rich text: pick one editor (e.g. Tiptap), store as sanitized HTML or JSON; sanitize on output.
- Slug field auto-generates from title, editable, uniqueness-checked, changes create an automatic 301 in `redirects`.
- Preview: draft preview via signed, expiring URL or admin-only route.
- SEO panel on every content form (docs/03): live SERP preview, character counters, missing-field warnings.
- Media library: upload, replace, delete (blocked if in use), alt text required before publish.
- Enquiries inbox: status changes, export CSV, email notification to client on new enquiry.
- Settings screen: everything the client might want to change without a developer.
- Roles: `admin` can manage users/settings/redirects; `editor` can manage content and enquiries only.

## Auth

- Email + password, hashed with argon2id (or bcrypt cost ≥ 12 if argon2 unavailable on host).
- Sessions in DB, httpOnly + Secure + SameSite=Lax cookie, rotating on login, 7-day sliding expiry.
- Login rate limiting and lockout/backoff after repeated failures.
- Optional later: TOTP 2FA for admins.
- No public registration. Admin user is created via seed/CLI script.

## Uploads

- Validate mime by content sniffing, not extension. Allow-list: jpg, png, webp, avif, svg (sanitized or disallowed), pdf.
- Max size per type, enforced server-side.
- Hostinger Node hosting: uploads live in `MEDIA_DIR`, a folder on the Hostinger account outside the deployed app (each deploy replaces the app's folder), served by `/media/<key>` with immutable caching. In production the site answers 500, with the reason in the runtime log, until it is set and writable. Decision: DECISIONS.md, 2026-10-24.
- Generate responsive variants (webp/avif) on upload or via next/image; store width/height.

## Email

- Transactional email over SMTP (Hostinger Email sending mailbox) for enquiry notifications and password reset. Credentials in env only.

## Caching and revalidation

- Public reads use tagged caching (`pages`, `page:{slug}`, `products`, `product:{slug}`, etc.).
- Every admin mutation calls `revalidateTag` for affected tags and `revalidatePath` for list pages and sitemap.
