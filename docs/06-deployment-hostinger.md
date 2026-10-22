# 06 — Deployment on Hostinger

## Before anything: confirm the plan

Hostinger runs Node.js/Next.js apps only on its **Business/Cloud web hosting plans (Node.js Web Apps) and VPS**. Classic shared plans (Premium/Single) and the Website Builder/CRM-style options will not run a Next.js server. Check in hPanel that **Websites → Add website → Node.js Apps** appears on this plan. If not, upgrade the plan or move to VPS.

## Recommended setup

1. Code in a **private GitHub repo** (`main` = production).
2. hPanel → Websites → Add website → **Node.js Apps** → connect GitHub → select repo/branch. Hostinger builds and deploys on each push.
3. Set Node version to match `.nvmrc`/`engines` in package.json.
4. Build command `npm run build`, start via the framework preset (Next.js). Confirm the detected output settings in the deployment screen.
5. Add environment variables in hPanel (never in the repo). Required list lives in `.env.example`.
6. Attach the domain, enable SSL, force HTTPS, choose one canonical host (www or apex) and redirect the other.

## Environment variables (example names)

`NEXT_PUBLIC_SITE_URL`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `AUTH_SECRET`, `EMAIL_API_KEY`, `EMAIL_FROM`, `ENQUIRY_NOTIFY_TO`, `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, storage keys if using R2/S3, `NEXT_PUBLIC_NOINDEX` (true on staging).

## Environments

- **Local**: `.env.local`, dev Turso DB.
- **Staging**: separate Hostinger Node app (subdomain, e.g. `staging.domain.com`), separate Turso DB, `noindex`, password-protected if possible.
- **Production**: main domain, production Turso DB.
  Never point staging at the production database.

## Database (Turso)

- Run migrations from CI or locally against the target DB before/at deploy; do not auto-migrate production on every app boot without review.
- Keep the Turso region close to the Hostinger datacenter chosen.
- Verify backup/restore once before launch.

## Uploads

Local disk may not persist across deployments. Use external object storage for media (docs/01). Record the choice in DECISIONS.md.

## Constraints to watch

- Plan resource limits (RAM/CPU/processes). Avoid heavy server-side image processing at request time; prefer pre-generated variants or an external image CDN.
- No long-running background workers on the managed Node product; use external schedulers/cron services or webhooks for scheduled publishing (e.g. a protected `/api/cron/publish` hit by an external cron).
- Check Next.js feature compatibility on the host (ISR, image optimization, middleware, Node vs Edge runtime). Use the Node runtime for anything needing the DB driver or auth.
- If limits become a problem, fallback options: VPS with Node + PM2 + Nginx, or keep the app on a different Node host and use Hostinger for the domain/DNS only.

## DNS and domain

- If the domain is on Hostinger, connect from the Node app screen; otherwise point A/CNAME records as instructed.
- Email: keep existing MX records untouched when switching site hosting. Add SPF, DKIM, DMARC for the sending provider.

## Launch checklist

- [ ] Production env vars set; secrets differ from staging
- [ ] SSL active, HTTP→HTTPS, one canonical host
- [ ] Admin user created, default seed data removed
- [ ] Enquiry form delivers email to the client; spam protection live
- [ ] Media upload, replace, delete work in production
- [ ] Sitemap/robots correct; noindex flag OFF
- [ ] Redirects from old URLs live
- [ ] Analytics and Search Console connected
- [ ] Backups verified; rollback path documented
- [ ] Client handover: admin login, short dashboard guide, who to contact
