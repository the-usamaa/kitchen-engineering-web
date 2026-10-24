# 00 — Build Workflow, Phases and Gates

Rule: **a phase is only done when its gate passes.** Report gate results to me before starting the next phase.

## Phase 0 — Discovery (no code)

Output: filled `PROJECT` block in CLAUDE.md, sitemap, content type list, list of integrations (forms, email, analytics, WhatsApp, maps).
Gate: I have approved the sitemap and content types.

## Phase 1 — Foundation

- Scaffold Next.js + TS + Tailwind, ESLint, Prettier, path aliases.
- Drizzle + MySQL/MariaDB connection, migration workflow, `.env.example`.
- Base folder structure per docs/05.
- CI-lite: `npm run check` = typecheck + lint + build.
  Gate: `npm run check` passes; app boots; DB connects locally.

## Phase 2 — Data model

- Schema for all content types, media, SEO fields, redirects, settings, users, audit log (docs/01, docs/02).
- Migrations generated and applied; seed script with realistic sample data.
  Gate: schema reviewed by me; seed runs cleanly on a fresh DB.

## Phase 3 — Auth and admin shell

- Admin login, sessions, roles (admin, editor), logout, password reset path.
- Admin layout: sidebar, breadcrumbs, empty states, toasts, form patterns.
  Gate: security items for auth in docs/04 pass; unauthenticated access to /admin/* and admin APIs is denied.

## Phase 4 — Dashboard CRUD per content type

Build in this order: Settings → Media library → Static-page SEO editors (Home, About, B2B, Contact, FAQs, Privacy, Terms) → Case Studies → Products/Catalogue (categories first) → Enquiries inbox → Redirects.
Each includes: list (search, filter, pagination), create/edit form with validation, draft/published/scheduled status, SEO panel, slug uniqueness, delete with confirm (soft delete).
Gate (per type): can create, edit, publish, unpublish, and delete a record entirely from the dashboard.

## Phase 5 — Public data layer

- Typed read functions per content type (published only), caching/revalidation tags, 404 handling.
- Sitemap, robots, redirects middleware (docs/03).
  Gate: public queries never return drafts; revalidation fires when content is saved in admin.

## Phase 6 — Frontend

- Design tokens (colors, type, spacing) agreed with me first.
- Components → shared templates (case study list/detail, catalogue list/category/detail) → each static page built and designed one at a time (Home, About, B2B, Contact, FAQs, Privacy, Terms) with its copy in code; only its URL, status and SEO come from the dashboard.
- Accessibility pass (keyboard, contrast, alt text, landmarks), performance pass (images, fonts, JS size).
  Gate: Lighthouse mobile ≥ 90 on Performance, ≥ 95 on SEO/Best Practices/Accessibility for home + one of each template.

## Phase 7 — Hardening and launch

- Full docs/04 security checklist, docs/03 SEO checklist.
- Deploy to Hostinger staging/preview domain, test forms, email, uploads, redirects.
- Backups configured, DNS cutover plan, post-launch monitoring.
  Gate: launch checklist in docs/06 fully ticked.

## Definition of done (every slice)

- Typecheck, lint, build pass.
- Inputs validated server-side.
- Empty, loading, and error states handled.
- No hard-coded client copy, except in the coded static pages (docs/02).
- Short note added to `CHANGELOG.md` and any new env var added to `.env.example`.

## Session habits

- Start each session: read CLAUDE.md, check `CHANGELOG.md`, state what slice we are on.
- End each session: update `CHANGELOG.md` with done / next / open questions.
- Keep a `DECISIONS.md` for choices that would be painful to rediscover (why X over Y).
