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

## Archive deployment (staging, no GitHub link)

When GitHub can't be linked, the Node app is built from an uploaded zip. Why and what is excluded: DECISIONS.md, 2026-10-24.

- `npm run deploy:zip` builds `deploy/ke-app.zip` (gitignored) from the **last commit**: commit first, uncommitted changes are not shipped (the script warns).
- It contains only `package.json`, `package-lock.json`, `.nvmrc`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs` and `src/` (minus tests, `src/test/` and the DB CLI). Never add `CLAUDE.md`, `docs/`, `.claude/`, `.env*`, test logins or local tooling, and never put such files in `public/`.
- The script prints PASS/FAIL for excluded names and secret values and refuses to leave a zip behind on FAIL.
- Migrations and seed run from the Mac against the staging database (Remote MySQL rule for your IP, removed afterwards), not on the server.

Redeploy (one command locally, then three Hostinger steps, done through hPanel or the Hostinger API):

1. `npm run deploy:zip`
2. Upload `deploy/ke-app.zip` to the staging website's `public_html` (File Manager, or the API's upload URL).
3. Start a build: Node 24, framework Next.js, build script `build:hostinger`, npm, archive path `ke-app.zip`. Read the build log; a successful build replaces the running app.
   - `build:hostinger` is `NEXT_BUILD_CPUS=1 next build --webpack`. One build worker: Next starts one per CPU (56 on Hostinger's server) and the account's process limits kill them (`build worker exited with code: null and signal: SIGABRT`). Turbopack (the default `build`) fails on Hostinger: its PostCSS worker process for `globals.css` exits before Turbopack can connect ("node process exited before we could connect to it"), most likely Hostinger's per-account process limits. Webpack runs PostCSS in-process. Local `npm run build`/`check` stay on Turbopack.
4. After a schema change, run `npm run db:migrate` against the staging database first. `NEXT_PUBLIC_*` changes need a new build, not just a restart.

## Updating a live site safely

Three things live in three places, and an update only ever touches the first:

| What     | Where                                            | How it changes                                                              |
| -------- | ------------------------------------------------ | --------------------------------------------------------------------------- |
| Code     | the zip (`ke-app.zip`), replaced on every deploy | `npm run release -- <staging\|production>`                                  |
| Database | MariaDB                                          | additive migrations only (`db:migrate`); content is edited in the dashboard |
| Uploads  | `MEDIA_DIR` outside the app                      | the dashboard; never part of a deploy                                       |

`npm run release -- staging` (or `production`) does, in order: preflight (on `main`, clean tree), types + lint + tests, `git push`, **a `mysqldump` backup of the target database** to `deploy/backups/`, `db:migrate`, then builds the zip and prints the three Hostinger steps. `--no-db` skips the backup and migration for code-only changes.

Rules once real content exists on a site:

- **Never** run `db:reset`, `db:seed`, `db:launch` or import `ke-data.sql` / `ke-media.zip` against it. Those replace data and are for the first load only (they already refuse Hostinger-named databases, except the manual SQL import).
- A schema change must be backwards compatible with the running code for the minutes between migrate and deploy: add columns/tables (nullable or defaulted), never rename or drop in the same release. Drop in a later release once nothing reads the column.
- New default content (a new category, a sample study) is added in the dashboard on the live site, or by a small idempotent script that only inserts what is missing; never by re-importing everything.
- Do staging first, check it, then the same commit to production. The release script is identical for both.
- Roll back code by redeploying the previous commit's zip (`git checkout <sha> && npm run deploy:zip`); roll back data from the backup the release script saved (or Hostinger's daily backup).

## Images, caching and the CDN

- **Upload** (`src/lib/media/process.ts`): the original is re-encoded (EXIF stripped, auto-rotated), then WebP copies are made once at 480, 960 and 1600 px wide (only widths smaller than the original). Nothing is resized per request.
- **Serving**: `next/image` uses `src/lib/media/image-loader.ts`. For uploaded images it points at the matching WebP copy in `/media/...`; if a copy was never made (small original) the route falls back to the next size up, then the original. Files in `/public` (placeholders, logos) go through Next's optimizer once and are cached for a year (`images.minimumCacheTTL`).
- **Caching**: `/media/*` is `public, max-age=31536000, immutable` (keys are random and never reused), so browsers and the CDN keep them. `/_next/static` is immutable too. HTML is `private, no-store` on purpose (data is cached server-side by tag).
- **CDN**: Hostinger's CDN (`server: hcdn`) is on for the live domain; switch it on for production at cutover. It caches the two immutable paths above and nothing else. No Cloudflare in front (DECISIONS.md, 2026-10-24).
- **Before replacing sample photos**: upload originals at least 1600 px wide, JPG or PNG up to 10 MB; WebP sizes are made for you.

## Hostinger platform notes (verified on staging, 2026-10-24)

What the first deployment showed. Trust these over guesses; re-check if Hostinger changes the product.

**Account and site**

- Account `u217069425` (order 1007734174) also hosts the client's live WordPress site (`kitchenengineering.com.pk`) and other sites. Touch only the staging website, its database and its environment variables.
- The domain is registered on another customer account: DNS can't be read or changed through this account's API (403), although the nameservers are Hostinger's. `staging.` already had its A record and a Let's Encrypt certificate.
- `staging.kitchenengineering.com.pk` is an addon website created as a plain website, not through **Add website → Node.js Apps**. The Node.js build, environment and log APIs work on it, but the API's upload URL does not (404): upload the zip in hPanel **File Manager** (`public_html`, don't extract it).

**Build and runtime**

- Node 24 is offered (18/20/22/24). The build runs `npm install` (dev dependencies included), then the build script, on a 56-CPU server with tight per-account process limits: hence `build:hostinger` (webpack, one worker), see Archive deployment.
- Publishing copies the standalone output into a per-build version folder and switches `current` to it. `public_html` is left with only Hostinger's `.htaccess` (the uploaded zip and `default.php` are removed). Anything the app writes inside its own folder, such as `./.uploads`, is gone after the next deploy.
- LiteSpeed sits in front of the Node process: HTTP→HTTPS 301 is done for us, responses are gzip-compressed, dotfiles (`/.env`) get 403 from LiteSpeed before reaching the app, and it adds `Content-Security-Policy: upgrade-insecure-requests` to every response (it combines with ours when Phase 7 adds a CSP).
- Environment variables: the API replaces the whole set at once and only shows masked values, so keep the full list in `.env.staging.local` (gitignored) and send all of it each time.
- Runtime logs show one `failed to get redirect response TypeError: fetch failed` after login: Next.js could not prefetch the redirect target behind the proxy and fell back to a normal redirect. Login works; harmless.
- Cron jobs can't be created through this API: add them in hPanel (Scheduled publishing below). None exist yet for staging.

**What passed on staging:** HTTPS home, noindex (meta + `X-Robots-Tag`), `robots.txt` `Disallow: /`, staging-host sitemap, admin login, a dashboard edit showing on the public product page, a media upload (Origin/Host survive the proxy), and 404s for `/CLAUDE.md`, `/docs/…`, `/package.json`, `/ke-app.zip`.

**One tool per job** (agreed 2026-10-24, DECISIONS.md):

| Job                                            | Use                                                                                                                                                                  | Don't add                                                                                                                               |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| TLS, HTTPS redirect                            | Hostinger SSL + its redirect                                                                                                                                         | app-level redirects                                                                                                                     |
| CDN, edge DDoS shielding                       | Hostinger CDN (already on for the live domain, `server: hcdn`); turn it on for production at cutover                                                                 | Cloudflare proxying (needs moving DNS and would put two CDNs in front)                                                                  |
| Page and data caching                          | Next.js (Cache Components, cache tags, `revalidateTag` on save). Dynamic HTML is `private, no-store`, so the CDN only caches `/_next/static` (`immutable`) and media | Hostinger's LiteSpeed server cache for this site: Next sends no LiteSpeed cache headers, so it adds nothing but a second place to purge |
| Security headers, rate limits, auth, CSP, HSTS | the app (`next.config.ts`, docs/04). HSTS is not sent yet: add it with the CSP in Phase 7, production only                                                           | duplicate headers in hPanel                                                                                                             |
| Bot protection on forms                        | Cloudflare Turnstile (no DNS change needed)                                                                                                                          | a second captcha                                                                                                                        |
| Outgoing email                                 | Hostinger Email mailbox over SMTP, see Email                                                                                                                         | Resend or another sending service                                                                                                       |
| Backups                                        | Hostinger daily backups (files + databases); verify one restore before launch                                                                                        |                                                                                                                                         |
| Media storage                                  | folder on the Hostinger account (`MEDIA_DIR`), see Uploads                                                                                                           | Cloudflare R2 (needs DNS on Cloudflare)                                                                                                 |

## Production (live since 2026-11-30)

- `kitchenengineering.com.pk` is a Hostinger **Web App** (archive upload, Node 24, Next.js, build `npm run build`). Database `u217069425_ke_prod`, media `/home/u217069425/ke-media/production`. Coming soon mode on, `NEXT_PUBLIC_NOINDEX=true`.
- To redeploy: `npm run release -- production`, then hPanel → Deployments → Redeploy → upload `deploy/ke-app.zip`.
- Changes go to staging first, then the same commit to production. Never straight to production.
- The old WordPress site was deleted. Its All-in-One WP Migration backup is in `/home/u217069425/ke-backups/`.
- **Never delete or re-create the main website without saving the DNS zone first.** Doing so on 2026-11-30 removed the Google Workspace MX, DKIM, DMARC, site verification and staging records; they were re-added by hand (hPanel → Domains → DNS; its history tab lists removed records). Mail is Google Workspace, not Hostinger Email.
- Production runs with `NEXT_PUBLIC_NOINDEX=false` (true only on staging; it also switches analytics off there). Opening to search later is dashboard-only: allow indexing in Settings → Search engines and turn coming soon off in Settings → Maintenance mode.

## Environment variables (example names)

`NEXT_PUBLIC_SITE_URL`, `DATABASE_URL`, `DATABASE_POOL_SIZE` (optional), `AUTH_SECRET`, `CRON_SECRET`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `EMAIL_FROM`, `ENQUIRY_NOTIFY_TO`, `MEDIA_DIR`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_NOINDEX` (true on staging). Full list with comments: `.env.example`.

## Environments

- **Local**: `.env.local`, local MySQL 8.4 (or MariaDB 11.8 in Docker), see "Local database" below.
- **Staging**: separate Hostinger Node app (subdomain, e.g. `staging.domain.com`), separate MariaDB database and user, `noindex`, password-protected if possible.
- **Production**: main domain, production MariaDB database and user.
  Never point staging at the production database.

## Database (MariaDB on Hostinger)

Hostinger's databases are **MariaDB 11.8** (`11.8.9-MariaDB-log` when checked on 2026-10-23); the app uses Drizzle's MySQL dialect with the `mysql2` driver, which MariaDB speaks. Why we moved off Turso and what to watch for: DECISIONS.md, 2026-10-23.

### Create the database (hPanel)

1. hPanel → **Websites → Manage → Databases → Management**.
2. Create a database and user per environment (Hostinger prefixes both, e.g. `u123456789_ke_prod` / `u123456789_ke`). Use a long random password.
3. Set `DATABASE_URL` in the Node app's environment variables:
   `mysql://u123456789_ke:PASSWORD@HOST:3306/u123456789_ke_prod`
   - `HOST`: for the Node app on the same Hostinger account use `127.0.0.1` (not `localhost`, which Node may resolve to IPv6 `::1`, which the database user may not be allowed from); hPanel shows the exact host next to the database.
   - Percent-encode special characters in the password (`encodeURIComponent`).
4. Keep `DATABASE_POOL_SIZE` small (default 5): Hostinger limits concurrent connections per database user.
5. Check the database's character set once: `SELECT @@character_set_database, @@collation_database;` must be `utf8mb4` / a `utf8mb4_*` collation (tables inherit it). If not: `ALTER DATABASE u123456789_ke_prod CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;` before the first migration.
6. `npm run db:reset` and `npm run db:seed` refuse Hostinger-named databases (`u<digits>_…`) and production processes even on `127.0.0.1`, since the production database is on the same server as the app.

### Migrations

- `npm run db:generate` after a schema change (commit the SQL), then `npm run db:migrate` with `DATABASE_URL` pointing at the target database, from your machine via Remote MySQL (below), before deploying the code that needs it. The app never migrates itself on boot.
- `npm run db:seed` refuses non-local databases unless `--allow-remote` is passed; never seed production.
- **Never `mysqldump` the local MySQL database into Hostinger**: dumps carry MySQL-only collation names (`utf8mb4_0900_ai_ci`) that MariaDB rejects. Move content through the dashboard, or migrate + seed.
- Backups: hPanel → Databases → Backups. Verify one restore into a scratch database before launch (docs/04).

### Connect to Hostinger's database from your Mac (Remote MySQL)

1. Find your public IP (e.g. search "what is my IP").
2. hPanel → **Databases → Remote MySQL** → add your IP, pick the database, **Create**. Avoid "Any host" (`%`).
3. The host to use is shown on that page (a server hostname or IP), port `3306`, with the same user, password and database name as above.
4. Test it: `.local-mysql/mysql/bin/mysql -h HOST -P 3306 -u USER -p DBNAME`.
5. TLS: if the server offers it, append `?ssl={"rejectUnauthorized":true}` (URL-encoded: `?ssl=%7B%22rejectUnauthorized%22%3Atrue%7D`) to `DATABASE_URL`. If the connection fails with a TLS error, the server doesn't offer it; then only use remote access from trusted networks.
6. Remove your IP from Remote MySQL when you're done; your home IP may change.

### Running the test suite against Hostinger's MariaDB

Local tests run on MySQL 8.4, so run the suite once against real MariaDB before cutover (and after schema changes):
create an empty database `…_ke_test` in hPanel (Hostinger users can't create databases from SQL), allow your IP in Remote MySQL, then

```bash
TEST_DATABASE_URL='mysql://USER:PASSWORD@HOST:3306/u123456789_ke_test' npx vitest run src/db
```

With a database name in the URL the helper drops and re-migrates that database's tables instead of creating new ones, test files run one at a time, and tests get 30 s instead of 5 s (each round trip to Hostinger is slow). The whole suite takes about 2 minutes. Never point it at staging or production: it drops every table. Last run: 2026-10-23, 243/243 passed on `11.8.9-MariaDB-log`.

Hostinger server settings seen on that run (they differ from local MySQL 8.4, and the code works with both):

- `wait_timeout` = 20 s: idle connections are closed by the server. The pool drops idle connections after 15 s (`src/db/client.ts`), before the server does; don't hold a single connection open in scripts.
- Isolation `READ-COMMITTED` (MySQL default is `REPEATABLE-READ`); the check-then-write transactions lock rows with `FOR UPDATE`, which works under both.
- `sql_mode` is not strict (`NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION`): an over-long value is truncated with a warning instead of rejected. Zod validation caps lengths before writes; keep it that way.
- Per user: 75 concurrent connections, 500 connections per hour, 120 s max statement time. Because idle connections can't outlive 20 s, every quiet spell means new connections on the next request (up to `DATABASE_POOL_SIZE` for a page that runs queries in parallel). Watch the hourly limit on staging under crawler traffic; if it bites, lower `DATABASE_POOL_SIZE` to 2–3 or try `SET SESSION wait_timeout` in the pool's connection hook (not yet checked whether Hostinger allows it).

## Local database

Two options. Both give you `DATABASE_URL` (the app's database) and `TEST_DATABASE_URL` (no database name: tests create and drop throwaway `ke_test_*` databases there).

### Option A (default): bundled MySQL 8.4, no admin rights

Oracle's official MySQL 8.4 LTS build for macOS, unpacked into `./.local-mysql` (gitignored). MariaDB publishes no macOS builds outside Homebrew, so this is the closest official package; the code avoids everything that differs between the two (docs/05 → Database).

One-time install (Intel Macs; on Apple silicon use the `arm64` file):

```bash
mkdir -p .local-mysql && curl -fL https://cdn.mysql.com/Downloads/MySQL-8.4/mysql-8.4.11-macos15-x86_64.tar.gz | tar -xz -C .local-mysql && mv .local-mysql/mysql-8.4.11-macos15-x86_64 .local-mysql/mysql
```

```bash
npm run mysql:setup
```

`mysql:setup` creates `.local-mysql/my.cnf` and the data directory, starts the server on `127.0.0.1:3306`, creates the `kitchen_engineering` database and a `ke` user with a random password, and appends `DATABASE_URL` and `TEST_DATABASE_URL` to `.env.local`. Root has no password but the server only listens on 127.0.0.1. Then:

```bash
npm run db:reset
```

```bash
npm run admin:create -- --email you@example.com --name "Your Name"
```

Day to day: `npm run mysql:start` before working, `npm run mysql:stop` when done (it does not start at login). Logs: `.local-mysql/mysqld.log`. To start over, stop it and delete `.local-mysql/data` and the two DB lines in `.env.local`, then run `mysql:setup` again.

### Option B (optional): MariaDB 11.8 in Docker

Exactly Hostinger's engine. Needs Docker Desktop or OrbStack.

```bash
docker compose up -d
```

Then in `.env.local` (port 3307, so it can run next to option A; change the passwords via `KE_DB_PASSWORD`/`KE_DB_ROOT_PASSWORD` before first start if you like):

```
DATABASE_URL=mysql://ke:ke-local-dev@127.0.0.1:3307/kitchen_engineering
TEST_DATABASE_URL=mysql://ke:ke-local-dev@127.0.0.1:3307/
```

and `npm run db:reset`. `docker compose down` stops it; the data stays in the `ke-mariadb` volume.

## Uploads (media folder on the Hostinger account)

Decision: DECISIONS.md, 2026-10-24. Uploads go to `MEDIA_DIR`, a folder on the account **outside** the deployed app. The app's own folder is replaced by every deploy (seen on staging: files in `./.uploads` were gone after the next build), so it must never hold uploads.

- One folder per environment, never shared: `/home/u217069425/ke-media/staging` and `/home/u217069425/ke-media/production`. Never inside `public_html` (Hostinger regenerates it on deploy) or `domains/…`.
- Set `MEDIA_DIR` in the app's environment variables. In production the server checks at start-up that it is set and writable (`src/instrumentation-node.ts`); if not, every request answers 500 and the runtime log says why (`MEDIA_DIR is not set` / `… is not writable`). A relative path is rejected when the environment is parsed.
- Files are served by the app at `/media/<key>` with `Cache-Control: public, max-age=31536000, immutable` (keys are random and never reused), so the Hostinger CDN caches them in production. WebP sizes are made once at upload; nothing is resized per request.
- Disk space and the file-count (inode) limit are shared with the live WordPress site and the other sites on the account; every image is an original plus a few WebP files. Check usage in hPanel now and then.
- Backups: the folder is in the account's home directory, so Hostinger's backups include it. Verify one restore before launch.
- **First deploy with this code (not yet verified on the server):** set `MEDIA_DIR`, deploy, upload an image, redeploy, and check the image still loads. If the app can't write there, the site answers 500 and the runtime log says so.

## Launch content (6 categories, 8 products)

Source: `content/launch/` (`catalogue.json` + the renders, 3:4 portrait 1200×1600). Edit there, then rebuild:

1. `npm run db:launch`: recreates the **local** database, migrates, uploads the images through the real pipeline into `./.uploads`, seeds settings, coded pages, categories and products. Then `npm run admin:create -- --email … --name …` for a local admin.
2. `npm run deploy:content`: writes `deploy/ke-data.sql` (data only: settings, pages, media, categories, products; no users) and `deploy/ke-media.zip` (the media folder). The two belong together: media rows point at keys in the zip.
3. On Hostinger: `npm run db:migrate` against the empty target database (Remote MySQL), import `ke-data.sql` (phpMyAdmin or `mysql < ke-data.sql`), unzip `ke-media.zip` **inside `MEDIA_DIR`** (so `MEDIA_DIR/media/2026/11/…` exists), create the admin with `npm run admin:create` against that database, set `MEDIA_DIR`, deploy `ke-app.zip`.
4. Replace the interim renders (KE-001…021 are 4:3 renders extended to 3:4 with dark fill) by editing the images in the dashboard media library; nothing else changes.

## Email (Hostinger Email over SMTP)

Decision: DECISIONS.md, 2026-10-24. The domain's inboxes are on Google Workspace (MX `smtp.google.com`); Hostinger only sends.

- Create one sending mailbox in hPanel → Emails, e.g. `noreply@kitchenengineering.com.pk` (Business hosting includes mailboxes). Sending works although incoming mail for the domain goes to Google. Leave the MX records alone.
- App variables: `SMTP_HOST=smtp.hostinger.com`, `SMTP_PORT=465`, `SMTP_USER` / `SMTP_PASSWORD` (the mailbox), `EMAIL_FROM="Kitchen Engineering <noreply@kitchenengineering.com.pk>"` (must be that mailbox). 587 (STARTTLS) also works if 465 is blocked.
- DNS (managed from the account that owns the domain): SPF already has `include:_spf.mail.hostinger.com`; add Hostinger's DKIM record for the domain (hPanel → Emails → DNS settings shows it), and later move DMARC from `p=none` to `quarantine` once reports look clean. Without DKIM, Gmail is likelier to file the mail as spam.
- Hostinger caps emails per mailbox per day; enquiry notifications and password resets are far below it.
- **First deploy (not yet verified on the server):** check that the app can reach `smtp.hostinger.com:465` by sending a password reset; if the runtime log shows a timeout, try 587, then ask Hostinger. Fallback: Google Workspace SMTP relay (needs `include:_spf.google.com` in SPF).

## Constraints to watch

- Plan resource limits (RAM/CPU/processes). Avoid heavy server-side image processing at request time; prefer pre-generated variants or an external image CDN.
- No long-running background workers on the managed Node product; scheduled publishing runs from a cron job (below).

## Scheduled publishing (cron)

`POST /api/cron/publish-scheduled` publishes everything whose scheduled time has passed, refreshes the cache tags, and clears expired rate-limit rows. It needs `CRON_SECRET` (32+ random characters) in the app's environment; without it the route answers 404.

hPanel → **Advanced → Cron Jobs**, every 5 minutes (`*/5 * * * *`), command:

```bash
curl -fsS -X POST -H "Authorization: Bearer CRON_SECRET_VALUE" https://kitchenengineering.com.pk/api/cron/publish-scheduled
```

Use the staging host and staging secret for staging. If the job stops, overdue items still go live the next time an editor saves them, and the public data layer (Phase 5) must only show `status = published`.

## Check on staging (can't be settled by code review)

- Client IP: `X-Forwarded-For` as seen by the app. The code trusts only the right-most entry (`src/lib/auth/request.ts`); if Hostinger adds more than one hop, raise `TRUSTED_PROXY_HOPS`.
- Origin/Host: an upload in the media library (passed on staging 2026-10-24) and a WhatsApp click both succeed (they 403 if the proxy rewrites `Host` without `X-Forwarded-Host`).
- The cron job above returns `{"ok":true,…}` and a scheduled test page goes live.
- Public routing (Phase 5): an unknown URL returns a real `404`, a deleted page `410`, an old URL its `301`; `curl -I` shows the status, not a 200. The proxy queries the database on every page request: watch connections per hour under crawler traffic (Server settings above).
- `robots.txt` says `Disallow: /` on staging (`NEXT_PUBLIC_NOINDEX=true`); `sitemap.xml` lists only published pages.
- Check Next.js feature compatibility on the host (ISR, image optimization, middleware, Node vs Edge runtime). Use the Node runtime for anything needing the DB driver or auth.
- If limits become a problem, fallback options: VPS with Node + PM2 + Nginx, or keep the app on a different Node host and use Hostinger for the domain/DNS only.

## DNS and domain

- If the domain is on Hostinger, connect from the Node app screen; otherwise point A/CNAME records as instructed.
- Email: keep existing MX records untouched when switching site hosting. Add SPF, DKIM, DMARC for the sending provider.

## Launch checklist

- [ ] Production env vars set (incl. `CRON_SECRET`); secrets differ from staging
- [ ] Scheduled-publishing cron job set up and returning ok
- [ ] Staging checks above done
- [ ] SSL active, HTTP→HTTPS, one canonical host
- [ ] Admin user created, default seed data removed
- [ ] Enquiry form delivers email to the client; spam protection live
- [ ] `MEDIA_DIR` set; media upload, replace, delete work in production, and an upload survives a redeploy
- [ ] Sending mailbox created, DKIM record added, a password reset email arrives
- [ ] Sitemap/robots correct; noindex flag OFF
- [ ] Redirects from old URLs live
- [ ] Analytics and Search Console connected
- [ ] Backups verified; rollback path documented
- [ ] Client handover: admin login, short dashboard guide, who to contact

## Maintenance mode

Dashboard → Settings → **Maintenance mode**. Turn it on and visitors see a maintenance or coming-soon page (HTTP 503 with `Retry-After`, `noindex`) instead of the site; choose the style, edit the heading and message, and show or hide the WhatsApp and email buttons. Signed-in admins and editors still see the whole site with a red reminder bar at the bottom. Saving applies at once (the proxy caches the flag for 5 s at most). The dashboard (`/admin`) and the API are never blocked.

How it works: `src/proxy.ts` rewrites every public page request without a session cookie to `/maintenance`; the public layout also checks the session against the database, so a made-up cookie gets the same page. If the database cannot be read, the flag counts as off (the site stays up). Use it for launch day (coming soon until go-live) and for future changes.

## Email

Two emails go out for every contact and quote enquiry (`src/lib/email/notify.ts`, templates in `templates.ts`):

| Email                                                      | From                                                   | To                                                   | Reply-To                            |
| ---------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------- | ----------------------------------- |
| Alert to the business                                      | `EMAIL_NOREPLY` (no-reply, falls back to `EMAIL_FROM`) | `ENQUIRY_NOTIFY_TO`, else the Settings contact email | the visitor (so Reply answers them) |
| Thank-you copy to the visitor (only if they gave an email) | `EMAIL_FROM` (the admin address)                       | the visitor                                          | the business inbox                  |

Set in the Hostinger environment: `SMTP_HOST=smtp.hostinger.com`, `SMTP_PORT=465`, `SMTP_USER` and `SMTP_PASSWORD` (the admin mailbox), `EMAIL_FROM="Kitchen Engineering <admin@kitchenengineering.com.pk>"`, `EMAIL_NOREPLY="Kitchen Engineering Website <noreply@kitchenengineering.com.pk>"`, `ENQUIRY_NOTIFY_TO=admin@kitchenengineering.com.pk`. Hostinger only lets an account send as its own mailbox or an alias, so create `noreply@` as a mailbox or alias first. Check the setup with `npm run email:check` (connects and logs in, sends nothing) and `npm run email:check -- --to you@example.com` (sends both sample emails). Locally with no SMTP settings the emails are printed in the dev server log.

## Cloudflare Turnstile (spam check on public forms)

Free. In the Cloudflare dashboard: Turnstile → Add site → the staging and production hostnames → widget type Managed → copy the site key and secret key into `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` (production must set both; the forms skip the check when they are empty). A Cloudflare account is all that is needed; the client can own it or we can use ours and move it later. For local testing Cloudflare publishes test keys that always pass.

### Email: what Hostinger and DNS looked like (checked 2026-11-23)

- The Hostinger Business hosting for kitchenengineering.com.pk belongs to the client's account (shared access). That account has **no Hostinger email plan**; hPanel offers one free mailbox (1 GB, 1 forwarding rule, 1 alias) with the hosting plan, not yet claimed.
- The domain is registered elsewhere (external domain) but its DNS is editable in hPanel. Current records: **MX = `SMTP.GOOGLE.COM`** (incoming mail is on Google: Workspace or Gmail for the domain); a Google DKIM key (`google._domainkey`); Hostinger DKIM CNAMEs (`hostingermail-a/b/c`), autodiscover and autoconfig for Hostinger mail; **SPF = `v=spf1 include:_spf.mail.hostinger.com ~all` (does not include Google)**; DMARC `p=none`.
- So there are two ways to send from the site, and the choice depends on where `admin@` / `info@` really live:
  1. **Google (recommended if the mailboxes are on Google):** `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_USER` = the Google mailbox, `SMTP_PASSWORD` = a Google **app password** (needs 2-step verification on that account). Add `include:_spf.google.com` to the SPF record. A `noreply@` can be an alias of that mailbox plus a "Send mail as" entry.
  2. **Hostinger mailbox:** claim the free email, create `admin@` and add `noreply@` as its alias. Receiving would still go to Google while the MX points there, so replies would not arrive in the Hostinger mailbox: only do this if mail moves to Hostinger (change MX) or Hostinger is used for sending only.
- Either way the code needs only the `SMTP_*`, `EMAIL_FROM`, `EMAIL_NOREPLY` and `ENQUIRY_NOTIFY_TO` variables. Preview the templates with `npm run email:preview` (writes `.email-preview/*.html`, nothing sent).
