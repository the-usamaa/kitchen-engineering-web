# CLAUDE.md — Project Instructions

> Read this file first in every session. It is the index. Detailed rules live in `/docs`.
> Fill in the `PROJECT` block below before the first build session.

## PROJECT

- Client: Kitchen Engineering
- Business type / audience: Kitchen Engineering is a seller for kitchen equipment and mainly on high end scale for industrial and such as well as smaller products for daily use. Our main audiencce are those building commercial kitchens for their business and need equipmenr or we build it for them from start to end. We operate in Karachi Pakistan and can deliver all over the pakistan, as well provide our services all over the Pakistan as well.
- Domain: https://kitchenengineering.com.pk/ (current site stays live; new site is built on a subdomain/staging host and cut over later, with redirects mapped from old URLs)
- Primary goal of the site: B2B leads and catalogue enquiries first; SEO is the traffic channel
- Content types needed: Static pages (Home, About, B2B, Contact, FAQs, Privacy Policy, Terms) fully coded, with only URL slug, publish status and SEO managed in the dashboard; Case Studies; Products/Catalogue (see docs/02). Location pages: a separate content type, decided later.
- Languages / regions: English, Pakistan (PKR)
- Sitemap (approved Phase 0): `/`, `/about`, `/services`, `/services/[slug]` (kitchen setup, cold rooms, design, fabrication, ventilation, ducting, maintenance, POS), `/contact`, `/faqs`, `/products`, `/products/[category]`, `/products/[category]/[slug]`, `/case-studies`, `/case-studies/[slug]`, `/privacy-policy`, `/terms`. Location pages planned later.
- Catalogue: enquiry-based. Per product either a PKR price range is shown (still with enquiry CTA) or price is "on request". Every product has an enquiry form and a WhatsApp button whose prefilled message identifies the page/product the visitor came from.
- Sample categories: Coffee Machines, Waffle & Donut Machines, Deck Ovens, Toasters, Panini Grills, Blenders, Slush Machines
- Reference material (client deliverables, Flow renders, prototypes, Motion Pack): `_reference/` in this folder, gitignored.
- Branding: guidelines received (proposal, not yet client-approved) — see docs/07-brand.md. Tokens still need agreeing before Phase 6 design work
- Integrations: Hostinger Email over SMTP (outgoing email), GA4, Google Search Console, Microsoft Clarity, Cloudflare Turnstile, Google Maps embed, WhatsApp click-to-chat, media in a folder on the Hostinger account (see DECISIONS.md)
- Contact details (WhatsApp, phone, address, enquiry email): placeholders until the client supplies them
- GitHub: https://github.com/the-usamaa/kitchen-engineering-web (private)

## STACK (default — do not swap without asking)

- Next.js (App Router) + TypeScript (strict) + Tailwind CSS
- Drizzle ORM + MariaDB on Hostinger (MySQL dialect, `mysql2` driver); local dev on MySQL 8.4 (see docs/06)
- Admin dashboard inside the same app at `/admin` (own auth, see docs/04)
- Deployed on Hostinger Node.js hosting via GitHub (see docs/06)

## HOW WE WORK

1. **Backend and dashboard first, frontend second.** Never build public pages before the content model and admin screens that feed them exist. See `docs/00-workflow.md` for phases and gates.
2. Work in small vertical slices: schema → server logic → admin UI → public page → tests/checks.
3. Before writing code for a phase, state the plan in 5–10 lines and wait for a go-ahead if it touches schema, auth, or deployment.
4. After each slice: run typecheck, lint, build. Fix before moving on.
5. Edit files directly. Do not paste large code blocks into chat for me to copy.
6. If a rule in `/docs` conflicts with my request, tell me and ask which wins.

## RULE FILES (read the relevant one before working in that area)

| Area                                            | File                            |
| ----------------------------------------------- | ------------------------------- |
| Phases, gates, definition of done               | docs/00-workflow.md             |
| Data model, admin dashboard, auth, uploads      | docs/01-backend-dashboard.md    |
| Pages, Case Studies, Products fields            | docs/02-content-types.md        |
| SEO fields, metadata, schema.org, sitemap       | docs/03-seo.md                  |
| Security checklist                              | docs/04-security.md             |
| Code style, structure, naming, testing          | docs/05-code-standards.md       |
| Hostinger deployment, env vars, domain, backups | docs/06-deployment-hostinger.md |
| Brand: logo, colour, type, imagery, voice       | docs/07-brand.md                |
| Motion: KE Motion Pack, where each piece goes   | docs/08-motion.md               |

## NON-NEGOTIABLES

- No secrets in the repo. `.env.local` is gitignored; `.env.example` is kept current.
- Every public write endpoint (contact/enquiry forms) is validated, rate-limited, and spam-protected.
- Every public page has unique title, meta description, canonical URL, and OG image.
- Case Studies, Products/Catalogue, Settings and every page's SEO are editable from the dashboard. Static pages are the one exception: their layout and copy are coded (`src/components/site/pages/`, shared copy in `src/content/`), never dashboard fields.
- Motion: the KE Motion Pack (docs/08) is used site-wide, on every public page, not only Home. New public UI uses its pieces and curves before inventing animation; reduced motion and no-JS must still show everything.
- Never mark a phase done until its gate in docs/00 passes.
