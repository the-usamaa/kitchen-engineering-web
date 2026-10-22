# Changelog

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

- Hashing library for passwords (argon2id via `@node-rs/argon2` preferred; must confirm it installs on Hostinger).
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
