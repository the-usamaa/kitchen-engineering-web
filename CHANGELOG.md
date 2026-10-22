# Changelog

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
