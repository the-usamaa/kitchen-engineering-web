# 05 — Code Standards

## Language and tooling

- TypeScript `strict: true`, no `any` without a comment explaining why.
- ESLint (next/core-web-vitals + typescript) and Prettier; `npm run check` must pass before every commit.
- Zod for all runtime validation; infer TS types from Zod/Drizzle, do not duplicate them.

## Structure

```
src/
  app/
    (public)/            # public routes
    admin/               # dashboard routes (auth-gated)
    api/                 # route handlers (forms, webhooks, uploads)
    sitemap.ts, robots.ts
  components/
    ui/                  # primitives (button, input, dialog, table)
    admin/               # dashboard-only components
    site/                # public site components; pages/ = one coded component per static page
  db/
    schema/              # one file per entity
    migrations/
    queries/             # read functions (public) and write functions (admin)
    seed.ts
  lib/
    auth/  validation/  seo/  media/  email/  utils/
  config/                # constants, nav, env parsing (Zod-validated env)
  content/               # coded copy shared by static pages (e.g. FAQs)
docs/  CLAUDE.md  CHANGELOG.md  DECISIONS.md  .env.example
```

## Conventions

- Files: `kebab-case.ts`; components: `PascalCase` exports; DB columns: `snake_case`; TS fields: `camelCase` (map in Drizzle).
- One component per file; components under ~150 lines — split otherwise.
- Server Components by default. `"use client"` only for interactivity, kept as low in the tree as possible.
- Data access only from `src/db/queries`. Components never import the DB client directly.
- Environment variables read in one place (`src/config/env.ts`) and validated at boot.
- No magic strings for statuses, roles, templates: export `as const` enums from one file.
- Server Actions return `{ ok: true, data } | { ok: false, error, fieldErrors? }`; never throw to the client for expected failures.
- Comments explain why, not what. No commented-out code.

## UI

- Tailwind with design tokens in CSS variables / theme; no arbitrary hex values in components.
- Reusable UI primitives first; no copy-pasted markup between screens.
- Accessible by default: semantic HTML, labels on inputs, focus states, keyboard operable dialogs, contrast AA.
- Every list and form has empty, loading, error states.
- Mobile-first; test at 360px, 768px, 1280px.

## Database

- Migrations only via Drizzle Kit; never edit applied migrations.
- SQL must run on MariaDB 11.8 (production) and MySQL 8.4 (local): no `MEMBER OF`, no `->`/`->>` JSON operators, no `RETURNING`, no engine-specific collation names. Inserts read ids with `$returningId()`; upserts use `onDuplicateKeyUpdate`. Check-then-write transactions lock what they read (`.for("update")`).
- Indexed or unique text columns are `varchar` with an explicit length (utf8mb4 index limit); long text is `text`.
- Add indexes for slug, status+published_at, foreign keys, and any column used in filters.
- Soft delete with `deleted_at`; public queries always filter `status='published' AND deleted_at IS NULL`.

## Testing and checks

- Unit tests (Vitest) for validation schemas, slug logic, SEO fallbacks, auth helpers.
- A small Playwright smoke suite: login, create+publish a record, view it publicly, submit an enquiry.
- Query modules that hold real SQL get tests against a real database: `useTestDatabase()` (`src/test/mysql.ts`) creates a throwaway `ke_test_*` database from `TEST_DATABASE_URL`, migrates it and drops it afterwards. Local MySQL must be running for `npm run test`.
- Before declaring a slice done: typecheck, lint, build, relevant tests.

## Git

- `main` is deployable. Work on short-lived branches; small commits, imperative messages (`Add case study schema`).
- Never commit `.env*`, build output, or uploaded files.

## Working with Claude

- Prefer editing files over pasting code in chat.
- Do not add dependencies, change the stack, or alter the schema without stating it first.
- When something is ambiguous, ask one concise question rather than guessing on schema, auth, or deployment.
