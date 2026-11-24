# Homepage design (approved 2026-11-15)

Approved reference: `prototypes/ke-homepage-prototype.html` (gitignored; open in a browser or with the `prototypes` preview in `.claude/launch.json`). Visual sources: `~/Downloads/ke-homepage-visuals-v3/` (Flow images and the intro film). Brand rules: `docs/07-brand.md`. Where this spec and the prototype disagree, this spec wins.

## Why

The homepage has two jobs: send equipment buyers into the catalogue, and send people planning a whole kitchen to the commercial-kitchen service and WhatsApp. It also has to feel premium and alive, unlike Pakistani competitors (none has a modern site), while staying light enough for Lighthouse mobile ≥ 90 (docs/00 Phase 6 gate).

## Goals

- Two clear paths from the first screen: Shop equipment, Build a kitchen.
- Visual first, very little text. Thin type.
- Motion that feels crafted (intro, word rise, sweeping buttons, sideways category scroll) and never blocks the page.
- Every lead path ends in WhatsApp with a prefilled message that names the page, product or business type.

## Non-goals

- No search, mega menu or "browse by business" on the homepage (not in the approved sitemap).
- No testimonials or client logos section (no content type yet).
- Static page copy stays coded (CLAUDE.md non-negotiable); the dashboard edits only slug, status and SEO.

## Anti-goals

- Heavy text blocks, bold oversized headings, generic two- or three-column card grids repeated section after section.
- Warm, beige or "stock café" imagery. Images follow the brand look: graphite steel, deep shadow, one crimson light accent, motion blur behind a sharp subject, fine grain.
- An intro that delays reading on repeat visits or for people who prefer reduced motion.

## Page, top to bottom

1. **Intro (once per session).** Full-screen layer over the hero film with a heavy backdrop blur and the KE logo centred (fades and scales in from 0.94). After about 2.3 s the blur clears and the logo fades; click or any key skips. Skipped entirely with `prefers-reduced-motion` or when `sessionStorage['ke-intro']` is set.
2. **Header.** Logo; four links (Equipment, Kitchens, Projects, Contact) with a red underline that draws in on hover; WhatsApp icon button; red "Get a quote". Transparent over the hero, frosted glass after 30 px of scroll. Hides while scrolling down past 160 px, returns on any scroll up. Phones: logo, WhatsApp, menu button opening a right-side drawer.
3. **Hero.** 100svh, muted looping film (8 s) with the hero still as poster; thin frame line with two red square markers. One line centred at the bottom, Sora 200: "From one machine to the whole kitchen." Words rise one by one (70 ms apart) after the intro; then two centred buttons: Shop equipment (white), Build a kitchen (outline).
4. **Shop by category.** Label + small heading only. Desktop (>860 px): the section pins and vertical scroll moves the row sideways: four 3:4 cards visible, then the next two, then a seventh "View all products" card (dark; turns red on hover). Each card: image with a small index number, uppercase title, arrow. No link beside the heading, no progress bar. Phones: plain swipe row with snap.
5. **Featured equipment.** Grey section, 4-column grid (2 on tablet and phone), 8 products. Card: 3:4 studio image; on hover it crossfades to the in-use image and a white "View product" bar slides up (turns red on hover). Below: uppercase title and price (PKR range or "Price on request"). No SKU, brand, model or stock. Whole card is one link. Touch: no bar.
6. **Kitchens (service).** Full-bleed workshop photo with slight scroll parallax, dark gradient, text bottom-left: label, "Need the whole kitchen?", one short paragraph, five steps in a ruled row (Measure, Design, Fabricate, Install, Service), "Plan your kitchen". Links to the commercial-kitchen service page.
7. **Recent kitchens (projects).** Numbered list on the left, sticky 4:3 preview on the right; hovering or focusing a row wipes its photo in (clip-path) and shows "02 / 04". Phones: each row shows its own photo, no preview panel.
8. **Start here (closing CTA).** Dark panel with kitchen photo and red glow that follows the pointer. "What are you setting up?" with six choices (Café, Restaurant, Bakery, Hotel, Cloud kitchen, Something else). Choosing one rewrites the big WhatsApp button label ("Plan my bakery on WhatsApp") and its prefilled message. "Or call" link below. Floating WhatsApp button hides while this button is on screen.
9. **Footer.** Raised panel on the same dark ground as the CTA: logo and tagline, three short link lists (Equipment, Company, Contact), © line, Privacy, Terms, social icons.

## Design tokens (to replace the placeholder palette in `src/app/globals.css`)

- Colours (docs/07 §4): ash `#161515`, ash-deep `#0e0d0d`, ash-raised `#1c1b1b`, ash-line `#2a2929`, hound `#464646`, grey-300 `#d9d9d9`, grey-100 `#f3f3f2`, crimson `#fe0000` (marks, large type), crimson-600 `#d40000` (buttons, links), crimson-700 `#a80000` (pressed), amber `#ffb332` (glow only).
- Type: headings Sora 200/300 as stand-in for Elegtro Volt Light/Thin; labels and buttons Chakra Petch 400 uppercase, 0.14–0.16em tracking, as stand-in for Montech V03; body Inter 300/400. Heading sizes: section h2 26–38 px, hero 28–52 px, CTA 30–54 px. Swap to licensed web fonts via `next/font/local` when they arrive.
- Layout: max width 1600 px, gutter `clamp(20px, 3.6vw, 56px)`, grid gap 24 px, header 76 px.
- Motion: `--ease-out cubic-bezier(.23,1,.32,1)`, `--ease-in-out cubic-bezier(.77,0,.175,1)`, `--ease-drawer cubic-bezier(.32,.72,0,1)` (already in globals.css). Buttons: colour sweep from bottom via `clip-path` 420 ms, label roll 420 ms, press `scale(.97)` 160 ms. Reveals: 800 ms fade-up 16 px, once. Hover effects only under `(hover:hover) and (pointer:fine)`. Every movement has a `prefers-reduced-motion` fallback (opacity only).

## Content and data

| Section                                                                                      | Source                                                                                         |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Hero line, button labels, section labels and headings, service paragraph and steps, CTA copy | Coded, `src/content/home.ts`                                                                   |
| Categories (6 + View all)                                                                    | `listPublicCategories()`; first six by `sort_order`, image from `image_id`                     |
| Featured products (8)                                                                        | `listFeaturedProducts(8)`; hover image = the product's second image if present, else no swap   |
| Projects (4)                                                                                 | `listLatestCaseStudies()` preferring `featured`; title, `industry`, `location`, featured image |
| Contact, WhatsApp number, socials, logo                                                      | `getPublicSettings()`                                                                          |
| Intro film and hero poster                                                                   | Static files in `public/home/` (coded page assets, not dashboard media)                        |

WhatsApp links use the existing click-to-chat builder with a message naming the page, product or business type.

## Approaches considered

1. **Server components plus small client islands (chosen).** Sections are server components reading the public queries; motion lives in a few small client components (intro, header, category scroller, project preview, CTA picker) and CSS. Keeps JS small for the Lighthouse gate.
2. **One client-rendered page with an animation library (Framer Motion/GSAP).** Faster to port the prototype, but adds 30–60 KB of JS, main-thread animation, and loses server rendering for SEO-relevant content.
3. **Port the prototype HTML as-is.** Fastest, but bypasses the data layer, the component structure in docs/05 and the dashboard-driven content.

## Constraints

- Phase 6 order (docs/00): tokens agreed first (this spec), then shared components, then the page. Lighthouse mobile ≥ 90 performance, ≥ 95 SEO, best practices and accessibility.
- No new dependencies without asking (CLAUDE.md stack rule). CSS transitions, WAAPI and IntersectionObserver cover all motion here.
- The hero film must stay small (target ≤ 1.5 MB, 1280 wide, no audio) and must not be the LCP element; the poster image is.

## Open items (do not block the build)

- All imagery and the film are AI placeholders. Product shots must match the real machines; people in project photos must be real and consented before launch.
- Fonts are stand-ins until Elegtro Volt and Montech web licences arrive.
- Tagline "Kitchen builders, for kitchen people." is not signed off.
- Service page URL: `/b2b` is the approved sitemap page for this; renaming to `/services` is a client decision.
- Contact details are placeholders until the client supplies them.
