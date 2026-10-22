# 04 — Security Checklist

Treat this as a gate for Phases 3, 4 and 7. Any item that cannot be met must be recorded in DECISIONS.md with the reason.

## Authentication and sessions

- [ ] Passwords hashed with argon2id/bcrypt (cost ≥ 12); never logged
- [ ] Session cookies: httpOnly, Secure, SameSite=Lax, rotated on login, invalidated on logout/password change
- [ ] Login rate limit + progressive delay; generic error messages (no user enumeration)
- [ ] Password reset tokens: random, single-use, short-lived, stored hashed
- [ ] No default or shared credentials; admin created via seed script with a strong generated password

## Authorization

- [ ] Every admin page, Server Action and Route Handler checks session AND role server-side (middleware alone is not enough)
- [ ] Editors cannot touch users, settings, redirects
- [ ] IDs in URLs are never trusted: verify the record exists and the user may act on it

## Input and output

- [ ] All inputs validated with Zod on the server (types, length, enum, URL schemes)
- [ ] Rich text sanitized (e.g. DOMPurify/sanitize-html) on save and render
- [ ] Drizzle parameterized queries only; no string-built SQL
- [ ] No `dangerouslySetInnerHTML` except for sanitized rich text and JSON-LD
- [ ] Redirect targets validated (no open redirects)

## Public forms

- [ ] Honeypot field + server-side rate limit per IP (hashed) + Turnstile/reCAPTCHA
- [ ] Length limits, email format check, strip HTML from submissions
- [ ] Email headers cannot be injected via form fields
- [ ] Privacy notice and consent text where required

## Uploads

- [ ] Mime sniffing, extension allow-list, size caps
- [ ] Random file names; originals' names stored as metadata only
- [ ] SVGs sanitized or rejected
- [ ] Files never executed or served from a path that allows script execution

## Headers and transport

- [ ] HTTPS enforced, HSTS enabled after verification
- [ ] Security headers via `next.config`: Content-Security-Policy (start report-only, then enforce), X-Content-Type-Options, Referrer-Policy, Permissions-Policy, frame-ancestors
- [ ] CSRF: Server Actions' built-in origin checks kept enabled; custom POST routes check Origin/token
- [ ] CORS closed by default on API routes

## Secrets and config

- [ ] `.env*` gitignored; secrets only in Hostinger environment settings
- [ ] Separate databases and DB users for staging and production (hPanel); each user granted only its own database
- [ ] Different secrets per environment; rotate if ever exposed
- [ ] `.env.example` has names only, never values

## Dependencies and supply chain

- [ ] Lockfile committed; `npm audit` reviewed before launch
- [ ] Dependabot/Renovate enabled on the repo
- [ ] Avoid unmaintained packages; justify each new dependency in the PR/commit message
- [ ] GitHub 2FA on, branch protection on `main`

## Data and privacy

- [ ] Collect only what the enquiry flow needs; retention policy for enquiries documented
- [ ] IPs stored hashed
- [ ] Audit log for admin writes
- [ ] Error messages shown to users are generic; details go to server logs

## Operations

- [ ] Hostinger database backups verified once before launch (restore a backup into a scratch database); Remote MySQL access limited to known IPs and removed when not needed
- [ ] Uptime monitoring on home + one dynamic route
- [ ] Error logging in place (e.g. Sentry free tier)
- [ ] Documented rollback: redeploy previous commit from GitHub
