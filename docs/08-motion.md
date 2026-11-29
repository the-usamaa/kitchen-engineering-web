# 08 — Motion (KE Motion Pack)

Source: `_reference/KE-Motion-Pack/` (gitignored; full guide in its `AGENTS.md`, live demo in its `index.html`). The kit is plain CSS + a small script, no libraries. **Use it on every public page, not only the home page.** Anything new on the public site that fits a kit piece uses the piece instead of a new animation.

## How it is installed

| What             | Where                                                                                               |
| ---------------- | --------------------------------------------------------------------------------------------------- |
| Styles (adapted) | `src/components/site/motion/ke-motion.css`, imported by `src/app/(public)/layout.tsx`               |
| Script (adapted) | `public/motion/ke-motion.js`, loaded by `<KeMotion />` (`src/components/site/motion/ke-motion.tsx`) |
| Logo SVGs        | `public/motion/svg/` (inline them to animate; an `<img>` cannot)                                    |
| Fonts / red      | `--ke-font-accent` = `--font-label`, `--ke-red` = `--crimson` (set at top of the CSS)               |

`<KeMotion />` is in the public layout. It renders the scroll progress bar and calls `KE.init(document)` after every client navigation, so `data-ke-in` pieces on the new page start. Call `window.KE?.init(el)` after injecting content yourself.

### Deliberate changes from the pack (do not "fix" back)

0. **The kit script runs only after hydration.** It edits the DOM (splits headline words, sizes canvases), which makes React throw the page away with a hydration error if it runs first. So `ke-motion.js` loads `lazyOnload`, its own `init` call is removed, and `<KeMotion />` calls `KE.init` through a short-lived observer. `public/motion/` is also excluded from the proxy matcher (`src/proxy.ts`), or it 404s.
1. **Kit preloader and page wipe removed.** The site has its own preloader (`ui/preloader.tsx`, uses `html.ke-pre`, which clashes with the kit's `.ke-pre`). The kit's page wipe reloads the whole page, which breaks Next client navigation.
2. Only the `ke-pre` class name collides with site code. Every other kit class is free; keep the `ke-` prefix for any new motion class.

## Rules (from the pack, non-negotiable)

- No brand fonts online (Elegtro Volt, Montech). Logo SVGs unmodified; `ke-logo--light` on light backgrounds.
- Red is rare; **one fire-gradient element per screen**; one big moment per screen (draw, cover or framed heading), the rest quiet.
- Easing: only `--ke-land`, `--ke-heavy`, `--ke-reveal`, `--ke-leave`. No bounce, no extra fade-up on top of a kit piece.
- Content readable with JS off and with reduced motion. Do not remove the reduced-motion block in the CSS.
- No fire-themed copy. No placeholder figures in `ke-stat`: real numbers only.
- Do not put `ke-words` on body text or `ke-type` on paragraphs.

## Where each piece is used

| Piece                          | Status                                                                                                                                                       |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ke-progress`                  | Every public page (layout)                                                                                                                                   |
| `ke-grid` + `ke-words`         | `PageHero` (About, B2B, Contact, FAQs, Cases, Catalogue, setup and legal pages)                                                                              |
| `ke-wipe`                      | `MarkedFigure` pictures (About, B2B)                                                                                                                         |
| `ke-loader--pulse`             | Contact form submit button while sending                                                                                                                     |
| Existing site equivalents kept | Preloader, brand cursor, `Reveal`, stats counter, client strip, before/after slider, FAQ accordion, WhatsApp float. Do not stack a kit piece on top of these |

For new work use the pack's page map (AGENTS.md §6): products → `ke-product` tiles and `ke-skeleton` while filtering, `ke-tabs` for specs; case studies → `ke-photo` tiles, `ke-compare` / `ke-viewer`, `ke-wipe` on lead pictures; about → `ke-logo--draw` once and `ke-cover` on the crew photo; process → `ke-steps`; FAQs → `ke-faq`; contact → `ke-field`.

## Video clips

Prefer code pieces. When a clip fits (hero, reveal page), use `<video class="ke-video" data-ke-video muted playsinline preload="none" poster=…>`; never with sound. Copy only the clip and poster used into `public/`. WebM-with-alpha does not work in Safari. Clip text is sample copy: re-render before use.

## Checklist for any page touched

JS off → all visible; reduced motion → nothing moves, nothing missing; 375 px no sideways scroll; keyboard works; no `Elegtro`/`Montech` requests; `npm run check` passes.

## Images (Flow)

Generate new page imagery in Google Flow (see the flow skill), Pakistani and documentary in look: real workshops and kitchens in Karachi, South Asian crews, natural light, no stock feel; dark studio shots with red rim light for products (see the pack's `demo-img/` and `_reference/flow/ke-pk-flow/`). Mark AI illustrations as such in captions. Keep raw output in `_reference/`, copy only the final into `public/site/`.

## Type and contrast (2026-11-22)

- Headings and labels are Sora (`--font-head`, `--font-label`). Chakra Petch (`--font-nav`) is used only for the header menu and mobile menu.
- Text that sits on a photo or art needs a scrim or a dark plate: archive project count and catalogue hero count have dark plates; case, category and reel cards have stronger bottom scrims. Counts on a white active chip use `--hound`, not the muted-on-dark grey.
- Catalogue cards no longer show key figures (specs); they stay on the product page.

## Round 3 notes (2026-11-22): match the pack exactly

- **Rule:** when a site component has a pack equivalent, copy the pack's markup, curves and timings from `_reference/KE-Motion-Pack/index.html` and `web/ke-motion.css`; do not invent a variant. Check each piece against that demo page.
- **Buttons:** the fire sweep slides in smoothly (700 ms, `--ke-reveal`), text colour does not jump (white stays white), and the three dots (`.btn-dots`, rendered by `BtnLabel`) each glide 3, 7 and 12 px a beat apart. The old 140 % background shift (the "stretch") is removed.
- **WhatsApp:** `FloatingWhatsApp` is the pack's `ke-float` (typing bubble, label opens on hover/focus); the header WhatsApp button stays the original icon button (client decision).
- **Fields:** underline style with a square by the label and a fire line that draws on focus (`.pg-field`, `.qd .f`), as `ke-field`.
- **Loaders:** `RouteLoader` (root layout, `motion/route-loader.tsx`, self-contained CSS) shows the dots-and-bar loader after 250 ms whenever a link to another page or filter is loading; `loading.tsx` for `/products` and `/case-studies` adds a `ke-bar` plus skeleton tiles. It lives in the root layout because anything using `usePathname()` is hidden while a navigation is pending.
- **Hero slider nav:** the pack's viewer UI (caption chip `01 / 03` plus bars, active bar red and wider), bottom left; the overlapping arrows are gone.
- **Photo hover (`ke-photo`):** zoom, red bar grows under the name, four red squares close in from the corners (case-study cards, tiles).
- **Product and category tiles (`ke-product`):** hairline under the name, grey square at the end turns red and scales, red bar grows, the machine lifts.
- **Cards (`ke-card`):** industries on the home page and `.pg-card` get the drawn frame, corner squares and (industries) three dots.
- CSS order matters: motion CSS is imported after `site.css` in the public layout so it wins ties.

## Loading and paging (2026-11-22)

- **No skeleton pages.** The `loading.tsx` screens are gone: opening a page never shows a skeleton first. While another page loads, the old page stays and `RouteLoader` shows the logo mark loader (`ke-logo--loading`, knobs light one by one, bar fills) after 250 ms.
- **Skeletons only for cards.** Paging or filtering inside an archive (`.pager`, filter chips) marks the card grid `data-pending`, and its cards turn into skeleton tiles until the new set arrives. Grids opt in with `data-archive`.
- **Pagination everywhere.** `Pagination` (`listing/pagination.tsx`, numbered, crawlable `?page=N` links) is used by the catalogue, category pages, search, case studies and blog; pass `hrefFor` for archives with their own URLs. Public page sizes: products 16 (`PUBLIC_PRODUCTS_PAGE_SIZE`), case studies 12, blog 12. A page past the last returns 404.

## Hero slides (2026-11-22)

The home hero shows each picture as it is: no zoom or Ken Burns. Slides change with the pack's viewer wipe (`clip-path` opening left to right over the outgoing slide, 1.1 s, `--ke-heavy`), not a fade. Reduced motion: instant change.

## Page loader (2026-11-22)

The old mark-and-wordmark preloader is gone. `motion/page-loader.tsx` is the pack's logo-mark loader (`ke-logo--loading`) on a dark curtain, on every public page load, timed to the page instead of a clock: a page that loads within 300 ms never shows it; a slower one shows it from 300 ms, for at least 500 ms, and the curtain lifts (the pack's heavy-curve wipe) as soon as the window `load` event fires, or after 8 s at most. It is markup plus a tiny inline script, so it works before React hydrates, and it fires `ke:ready` when finished or not needed (the hero and header entrances wait for it only while it is visible). Navigating between pages inside the site uses `RouteLoader` (same mark) instead.

Home page exception: the loader always shows there, from the first paint, for at least 1 s (longer if the page is still loading), as the brand moment. All other pages keep the timed-to-load behaviour above.

## Staging round: speed, touch, loader (2026-11-25)

- **Images:** `npm run images` (scripts/optimize-public-images.mjs) writes WebP copies of every JPG/PNG in `public/{home,site,brand}` at 480/960/1600 px into `public/_w/`. The image loader points `next/image` and the hero `srcset` at them, so nothing in `/public` is resized on the server. Re-run it after adding a picture and commit `public/_w/`. `/_w` is excluded from the proxy and cached for a year; `/home`, `/site`, `/brand` for 30 days, `/motion` for a day.
- **Touch:** every hover effect on a card (`.cat .prod .ind .pg-card .pg-tile .pg-fig .feat .bl-card .cs-card .kit .ke-card .ke-photo .ke-product`) is written as `:is(:hover, .is-hover)`; `motion/touch-hover.tsx` adds `.is-hover` on touch devices while a card is in the middle of the screen (flame, corner marks, "view" button). Product cards also swipe sideways between their two pictures (`data-alt`). New card hover rules must use the same pattern, and the old `(hover: hover) and (pointer: fine)` guard is gone (blocks use `min-width: 0px`).
- **Loaders:** `PageLoader` and `RouteLoader` are both a full-screen dark overlay with the logo mark and the pack's fire bar (`ke-bar`) underneath. The bar is not a real percentage: it eases toward 92% while loading and jumps to 100% when the page is ready.

## Mobile art (2026-11-25)

A wide hero photo cropped to a phone screen is blown up and goes soft, so the big full-screen pictures have portrait versions made in Google Flow (9:16, the same scene recomposed, subject in the top ~55%, the lower ~40% left empty for the text, as the wide ones leave the left side empty). They live in `public/home/m/` and `public/site/m/`; `src/lib/media/mobile-art.ts` maps each wide picture to its portrait one (`MOBILE_ART`) and sets where the subject sits (`MOBILE_FOCUS`). The home hero and `PageHero` render a `<picture>` that switches at 760 px; WebP copies come from `npm run images` like everything else.

- Covered: the three home hero slides and the About, Commercial Kitchen Setup (B2B), Contact, FAQs and Services heroes.
- `PageHero` uses the portrait picture for its page even when a dashboard featured image is set: if the client swaps a hero image in the dashboard, make a new portrait file and update the map, or the phone keeps the old scene.
- Pictures uploaded in the dashboard (case studies, blog, products) have no portrait version; they use the normal responsive WebP sizes.
- Originals of the Flow output (768x1376, plus the unused extra variations) are in `_reference/flow/ke-mobile-art/`.

## Fixes (2026-11-25, round 2)

- **Breadcrumbs on phones:** `.pg-crumbs` items no longer break between the "/" and the name; the "/" is glued to the name (non-breaking space) and a long trail wraps item by item. The case study and blog trails also wrap.
- **Product image audit:** all 104 product photos and 156 feature images in `content/launch/images` were checked. One was broken: `curved-glass-cake-display-chiller-in-use.jpg` was a 2716x1894 collage of nine small copies. It is replaced by a single 896x1200 photo made in Flow. `npm run db:replace-image -- <filename>` swaps a file that is already in the media library (sync-catalogue never replaces by filename); on staging use Dashboard, Media, Replace file instead.
- `white-espresso-machine.jpg` showed the back of the machine (a plain white panel); replaced with a front three-quarter studio shot made in Flow (896x1200). Same staging step as above: Dashboard, Media, Replace file.
- Category page hero (`CategoryHero`) is text only: the category picture on the right was removed on desktop and phones (title, description, product count and category chips remain). The dashboard's category image field is no longer shown on the category page.
- Kitchen-build card in product grids (`KitCard`): the workshop photo (`/home/workshop.jpg`, same as the whole-kitchen band) sits behind a dark scrim, so the card is no longer flat black. On phones the category rails (hero chips and "Explore other categories") no longer have the white fade box at the right; the next card peeking in already shows the rail scrolls.
- Category page hero (`CategoryHero`) has a background: the workshop photo (`/home/workshop.jpg`, the same one as the whole-kitchen band) under a dark scrim, so the hero is no longer flat black. Text and chips sit over it as before.
