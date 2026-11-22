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

Generate new page imagery in Google Flow (see the flow skill), Pakistani and documentary in look: real workshops and kitchens in Karachi, South Asian crews, natural light, no stock feel; dark studio shots with red rim light for products (see the pack's `demo-img/` and `_reference/ke-pk-flow/`). Mark AI illustrations as such in captions. Keep raw output in `_reference/`, copy only the final into `public/site/`.

## Type and contrast (2026-11-22)

- Headings and labels are Chakra Petch (`--font-head`, `--font-label`), weights 300 to 500. Sora is no longer used on the public site (the admin still loads it). Headings that were Sora 200 are now 300, Chakra Petch's lightest.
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
