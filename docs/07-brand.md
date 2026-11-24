# 07 — Brand Guidelines for the Website

Source files (not in the repo, too large): `KE-brand-playbook.pdf` (26 pp, the written rules, v1 Nov 2026) and `kitchen engr brand guidelines.pdf` (29 slides, the designer's visual deck). When they disagree, the **playbook wins**: it was written after the deck and corrects it. This file keeps only what affects the website, plus the parts of print, social and email that carry over.

**Status: proposal, not approved.** The client has not signed off the logo, tagline or the fire theme. Values marked `STARTING` are the playbook's recommendation or ours and still need confirming (Omar for visuals, Hatim and Saifuddin for brand decisions). Open items are in § 14. Tokens in § 4 are a proposal: per docs/00 Phase 6, they are agreed with Usama before they go into `globals.css`.

---

## 1. The brand in one line

- **Who:** the people who design, fabricate, supply and install commercial kitchens, based in Karachi.
- **Position:** premium in how we look, easy in how we talk. A serious builder that is simple to deal with.
- **Promise:** one partner who understands your kitchen and stands behind the work.
- **Different because:** we show the people and the workshop; we help first-time owners; kitchen, POS and coffee under one call.
- **Personality:** skilled, straight-talking, warm, proud of the work, never showy.

**The test for every page:** would a Gulshan cafe owner think "this is for me", while a hotel buyer still trusts it? If only one would, it's not right.

**On the website the visitor should think:** "I understand what they do, and I can see how to reach them."

## 2. How it should feel

A very well-run workshop where someone looks up, smiles and asks what you need. The design says "these people are serious"; the words and faces say "and I could talk to them".

| We feel  | Which means                                   | Never                                |
| -------- | --------------------------------------------- | ------------------------------------ |
| Skilled  | Precise lines, clean seams, details right     | Sloppy, or like a template           |
| Hot      | Energy, the glow of the workshop              | Dangerous, or like a sale poster     |
| Premium  | Space, restraint, one strong idea per section | Luxury hotel, "this is not for us"   |
| Human    | Real names, real faces, real kitchens         | Stock chefs, fake smiles             |
| Straight | Plain words, clear next steps                 | Corporate, salesy, exclamation marks |
| Local    | Karachi, Pakistani owners, roti plants, woks  | Imported, or trying to look foreign  |

## 3. Logo

The mark is a kitchen appliance that spells "ke": three knobs and a control panel on top, a hood notch, feet. Wordmark "Kitchen Engineering" is stacked on two lines.

| Version                            | Website use                                                        |
| ---------------------------------- | ------------------------------------------------------------------ |
| Full lockup (mark + stacked words) | **Default.** Site header, footer, email header, OG image fallback  |
| Mark alone                         | Favicon, app icon, admin sidebar collapsed, WhatsApp/social avatar |
| Wordmark alone                     | Only where the mark is already next to it                          |
| Red                                | On light or dark backgrounds                                       |
| White                              | On dark, on photos, on the gradient                                |
| Gradient                           | Large hero moments only, never small                               |
| 3D glass                           | An image, not the logo: campaign hero / launch banner only         |

Rules:

- Use the supplied files only (SVG). Never redraw, stretch, rotate, crop, recolour, or add shadow/outline/glow to the flat logo. No AI-generated copies.
- Never red logo on the gradient or on a busy photo: use white.
- Clear space = height of the "e" on all sides. `STARTING`
- Smallest size: the deck shows the mark at 78 px; below that the knobs close up. A favicon (16–32 px) needs a simplified mark (see § 14).
- Don't add the tagline inside the logo unless a lockup is supplied.
- Text: write "Kitchen Engineering" on first mention, then "KE", always capital K and E (the logo is lowercase; text is not).

## 4. Colour

The colours are the workshop: steel, shadow and the heat between them.

| Name        | Hex                 | Role                                                                          |
| ----------- | ------------------- | ----------------------------------------------------------------------------- |
| Crimson Red | `#FE0000`           | Accent: markers, one highlighted word, large headlines, logo. Rare on purpose |
| Ash Black   | `#161515`           | Near-black base: dark sections, body text on light                            |
| Hound Grey  | `#464646`           | Secondary text on light, frame lines on light, steel                          |
| White       | `#FFFFFF`           | Light base, text on dark                                                      |
| Light Grey  | `#D9D9D9` (approx.) | Borders, muted surfaces, text on dark                                         |
| Amber       | `#FFB332` (approx.) | The warm end of the fire gradient only. Not a UI colour                       |
| Silver      | grainy gradient     | Steel feel on light surfaces                                                  |

**Fire gradient** (the signature): crimson into amber, like heat rising on steel. Final stops aren't specified (the deck mislabels it `#161515`). `STARTING`: `#FE0000 → #FF6A00 → #FFB332`, used as a glow fading into Ash Black or white, with 4–8% monochrome grain on top.

**Dropped:** Sapphire Dust `#FBE6DA` (rejected, even though the deck uses it on letterheads) and Soft Blue `#99AEFF` (playbook recommends removing). No new accent colours: no blue, no green, except UI status colours (§ 4.2).

**Balance across the site** `STARTING`: near-black 45%, white and silver 30%, grey 15%, red and gradient 10%. Alternate dark and light sections down a page.

Don't: peach, cream or beige backgrounds; flat red on black as the default look (a competitor's territory); flame clipart or literal flame shapes; small red text on black.

### 4.1 Contrast (checked, WCAG 2.1)

| Pair                    | Ratio  | Verdict                                                                |
| ----------------------- | ------ | ---------------------------------------------------------------------- |
| Ash Black on white      | 18.2:1 | Body text                                                              |
| Hound Grey on white     | 9.4:1  | Secondary text                                                         |
| Light Grey on Ash Black | 12.9:1 | Secondary text on dark                                                 |
| **Crimson on white**    | 4.0:1  | **Fails AA for normal text.** Large text (≥24 px, or ≥19 px bold) only |
| **White on Crimson**    | 4.0:1  | **Fails AA for normal-size button labels**                             |
| Crimson on Ash Black    | 4.5:1  | Passes AA barely; playbook says avoid small red on black anyway        |
| Hound Grey on Ash Black | 1.9:1  | Never for text; lines only                                             |
| Light Grey on white     | 1.4:1  | Never for text; borders only                                           |

Consequence: `#FE0000` can't carry links, small labels or normal-size button text on white. Proposal (needs Omar's OK, see § 14): a darker **Crimson Deep `#D40000`** (5.5:1 on white) for text links, focus rings and solid buttons with white labels; `#FE0000` stays for markers, large headlines and the logo.

### 4.2 Proposed tokens (layer 1 of `globals.css`)

```css
--crimson-500: #fe0000; /* brand red: marks, large type, logo */
--crimson-600: #d40000; /* text, links, solid buttons (AA on white) — proposed */
--crimson-700: #a80000; /* hover/pressed — proposed */
--amber-400: #ffb332; /* gradient end only */
--ash-950: #161515;
--hound-700: #464646;
--grey-300: #d9d9d9;
/* plus an in-between grey scale built between these, for borders and surfaces */
```

UI status colours (success green, warning, danger) stay as functional colours for forms and the admin; they are not brand accents. Danger should not look like the brand red: keep it visibly different.

## 5. Typography

| Role                                  | Font (deck)            | Rule                                                           |
| ------------------------------------- | ---------------------- | -------------------------------------------------------------- |
| Headlines (H1, section titles)        | **Elegtro Volt Bold**  | Tight leading, sentence case, ≤ 7 words, ends with a full stop |
| Sub-headings                          | Elegtro Volt Medium    | One step below the headline, never competing                   |
| Labels, captions, specs, eyebrows     | **Montech V03 Medium** | Small, slightly letter-spaced, like labels on a drawing        |
| Short supporting text (a few lines)   | Montech V03 Light      |                                                                |
| Long reading text (body, FAQs, legal) | **To be chosen**       | Test Montech first; if tiring, add a plain readable sans       |

Rules: two sizes per section with a clear jump; align text to frame lines; highlight one word only, in crimson; max two weights per layout; no all-caps long headlines; no Thin weights at small sizes or on photos; no font substitution in final work without asking.

Before use on the site: web licences (WOFF2), character coverage (₨, en dash, curly quotes, ×, °, digits with tabular figures for prices/specs). Urdu is parked.

**Web type scale** `STARTING` (playbook only gives post/print sizes): H1 48–72 px desktop / 36–44 mobile; H2 32–44 / 28–32; H3 22–26; body 16–18 px, line-height 1.6; technical label 12–13 px Montech, +0.04–0.08 em tracking.

## 6. Graphic elements

The whole look comes from one idea: **a kitchen is drawn and measured before it is built.** Layouts look like an engineering drawing that has come alive with heat.

| Element             | Meaning                                   | Web spec `STARTING` (scaled from the playbook's slide specs)                                                                                                                           |
| ------------------- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frame lines         | Border of a drawing: planned and measured | 1–1.5 px, 40–60% opacity. White on dark, Hound Grey on light. **Never red**                                                                                                            |
| Red square markers  | Marked points; first spark on cold steel  | 10–12 px squares, sharp corners, no glow, always Crimson (white on the gradient). On the corners/ends of frame lines, **2–4 per section**, never floating                              |
| Three dots          | The logo's knobs: "ready to use"          | 10 px dots, 5 px gap. Top-right of a framed panel                                                                                                                                      |
| Technical labels    | Part numbers: everything is tracked       | Montech, 12–13 px, e.g. `KE / CREW / 01`, `HOOD NOTCH`, product SKUs                                                                                                                   |
| Fire gradient       | The one emotional moment                  | **One per page section, max one per viewport.** Glow, rising heat, rim light. Decision (Usama, 2026-11-15): buttons use `--fire-base` at rest and `--fire` on hover/sweep, in addition |
| Dot grid            | Engineer's dotted paper, perforated steel | 1.5 px dots, 20–24 px spacing, 10–16% opacity, section backgrounds                                                                                                                     |
| Film grain          | Real metal, real light                    | 4–8% monochrome noise, on gradients only                                                                                                                                               |
| Frosted glass panel | Steam on steel; text over an image        | 16 px radius, 24–40 px backdrop blur, 1 px light edge                                                                                                                                  |
| Motion blur         | Speed of a kitchen at rush                | In photography only (behind a sharp subject), 10–25% of frame                                                                                                                          |
| Blueprint drawing   | The kitchen before it exists              | Process steps, "how we build", logo explainer                                                                                                                                          |

Rules: use 2–3 elements per section, not all of them (it starts to look like a video game UI). Never decoration without structure. Square corners feel cut and fabricated; the knobs are the only circles. Never ship filler labels such as "Brand Identity Design" or "@2026" from the deck frames.

## 7. Photography and imagery

We show the people, the hands and the finished kitchens. Everyone else shows equipment.

- **Real people only on the published site.** Every person in the deck and playbook is AI-generated. Never present an AI person as real staff or a client. Consent for every face; safety gear worn properly.
- **AI renders are allowed for catalogue/concept images** only if they match the real product exactly.
- No stock chefs, no luxury-hotel look, no over-graded red skin, no unsafe work, no clients' private details.

| Subject              | Good looks like                     | Light/framing                               |
| -------------------- | ----------------------------------- | ------------------------------------------- |
| Crew                 | One real, named person with a craft | Sharp face, rim light, soft workshop behind |
| Hands and sparks     | Welding, grinding, measuring, close | Macro, spark glow, dark surroundings        |
| Owners in kitchens   | Proud, relaxed, at handover         | Their real light, shallow depth             |
| Finished kitchens    | Wide, true, in use, steam and cooks | Wide lens, straight lines, clean steel      |
| Machines (catalogue) | True proportions, clear detail      | **Dark studio, crimson glow from below**    |
| Before / after       | Same angle, honest                  | "Before" desaturated, "after" full colour   |

**Website rule from the playbook: live text, never text baked into images** (the current site's poster heroes are blurry and hurt SEO/accessibility). Headlines over images are HTML, using a frosted panel or a gradient scrim for contrast.

## 8. Voice and copy (coded pages, `src/content/`, emails, form messages)

**The engineer who picks up the phone.** Plain, proud of the work, useful first, warm not slick.

- Headlines: ≤ 7 words, one idea, full stop, **no exclamation marks**.
- Numbers only if real and confirmed, stated exactly. If we can't prove it, we don't say it. "Welded by us" only for what KE fabricates, not resold machines.
- Talk about their business, not only machines. Don't assume trade terms. Don't make small cafes feel too small.
- Default CTA: **"Message us on WhatsApp."** Secondary: "Call us", "Ask us".
- English only for now.

| Don't write                               | Write                                        |
| ----------------------------------------- | -------------------------------------------- |
| Transforming culinary environments.       | We build commercial kitchens that work.      |
| World-class, state-of-the-art solutions.  | Here's what we build, and who for.           |
| Contact our dedicated support team today! | Message us. A real person answers.           |
| Top-tier kitchen engineering solutions.   | Kitchens that keep up on your busiest night. |

**Use:** build, weld, fit, measure, fabricate, install · kitchen, workshop, crew, steel · your kitchen, your rush, your team · message us, call us, ask us.
**Avoid:** solutions, world-class, state-of-the-art, cutting-edge · unmatched, best in Pakistan, number one (unless proven) · culinary, curated, elevate, passionate · menu words: serve, plate, taste.

**Tagline** (not yet approved): _Kitchen builders, for kitchen people._ Exactly that punctuation, sentence case. Use on the home page and in the footer; on dark, "builders" may be crimson (only that word). Never reword, put beside a discount, or use on a page about a machine KE only resold.
**Supporting line for the website:** _If it's in a kitchen, we build it._
**Retire:** "Kitchens, Engineered end to end." (deck, merch, billboard) once the tagline is signed off.
**Fire:** until § 14 item 1 is resolved, no copy or imagery that makes fire the hero ("Fire is our raw material", "Forged to feed", "Something is heating up").

## 9. Website requirements from the playbook (§ 12)

| Requirement                                                                                     | Status in this project                                                |
| ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Live text, not text in images                                                                   | Rule above                                                            |
| Navigation by customer type as well as machine (cafe, restaurant, bakery, hotel, cloud kitchen) | **Not in the approved sitemap.** Needs a decision (§ 14)              |
| WhatsApp button on every page                                                                   | Already planned (CLAUDE.md)                                           |
| A clear process page: visit, design, build, install, support                                    | Services/process page is deferred. Needs a decision (§ 14)            |
| Real proof: real projects, named clients, dated reviews, with permission                        | Case studies cover projects; no testimonials/reviews content type yet |
| Remove old defaults ("Rated 0 out of 5", old footer date, "Prepration" typo)                    | Applies to migrated content and redirects                             |
| One domain everywhere (.com.pk, not .org)                                                       | Confirm `.org` is retired; redirect it if the client owns it          |
| Show prices where possible                                                                      | Already planned (PKR range or "on request")                           |

## 10. Website layout guidance (derived)

Not specified anywhere yet (the playbook lists "a website design system" as not included). Derived from the rules above `STARTING`:

- **Header:** full lockup, red on white or white on Ash Black; WhatsApp CTA always visible.
- **Hero:** one idea, live headline ≤ 7 words, one gradient moment or one strong real photo, frame lines + 2 markers, one primary CTA (WhatsApp) and one secondary.
- **Sections:** alternate Ash Black and white/silver; each section uses 2–3 graphic elements at most; generous space.
- **Buttons:** square-ish (0–4 px radius, matching "square, not round"). The deck's mock-ups show pill-shaped WhatsApp buttons, which contradicts the square rule; to confirm (§ 14).
- **Product cards and detail:** machine on a dark studio background with crimson under-glow, clean spec table on light (mirrors the playbook's catalogue rule: machine left, specs right). Technical labels in Montech for model, SKU, category. Price range or "Price on request" plus enquiry and WhatsApp.
- **Case studies:** real owner photos, before/after (before desaturated), named client with permission, dated.
- **Footer:** lockup, tagline, address, phone, WhatsApp, email.
- **Motion:** the Motion Pack is the guide: see docs/08-motion.md. Keep it restrained and precise (lines drawing in, markers appearing); respect `prefers-reduced-motion`. Decision (Usama, 2026-11-15): one short logo preloader is allowed (mark rises, wordmark types in, curtain lifts), once per session, skippable, never under reduced motion; it is built from the supplied logo file cropped, not redrawn. A brand cursor (red square marker, framed label on cards) is allowed in chosen sections only.
- **Colour scheme:** the brand is dark and light by section, not a user-toggled theme. Don't follow OS dark mode on the public site.
- **Admin dashboard:** may take the palette and fonts, but stays functional; graphic elements are for the public site.

## 11. Email (enquiry auto-replies, notifications)

Full lockup on white header; one strong image with live text (inboxes block images); short; one main button; footer with address, phone, WhatsApp, and a working unsubscribe for any marketing email. Signature: name, role, phone, logo; no large banners.

## 12. Carry-overs from other sections

- **WhatsApp is the front door:** every page points there. The prefilled message names the page/product (already planned). Sample replies in the playbook (§ 12) are for the KE team, not the site.
- **Catalogue PDF:** downloadable PDF as well as print: machine on the left in dark studio light, spec table on the right. Could be generated from product data later.
- **Social sizes for OG/share images:** OG 1200×630; share-friendly 1080×1350 (4:5). OG images follow the post layout: frame, markers, one headline, logo.
- **Checklist before publishing a page:** one idea; sounds like a person; headline ≤ 7 words; facts confirmed; spelling checked; one clear next step; real logo files and fonts; no peach; one gradient moment; sharp faces; no leftover labels; consent; picture true to product; WhatsApp link correct.

## 13. Never

Peach/cream/beige backgrounds · redrawn or distorted logo · AI faces presented as real people · invented quotes, reviews or statistics · stock chefs · discount badges everywhere · "world-class solutions" language · flat red on black as the default look · sounding like a restaurant · empty frosted panels or deck labels left in · text inside images · fire as the hero (until resolved).

## 14. Open questions and missing assets

Decisions (client / brand team):

1. **Fire story** (Gul Plaza): is it public, and is a fire-led look right? Affects all heat language and imagery. _(Hatim, Saifuddin)_
2. **Logo approved?** Old logo is the fallback. _(Hatim, Saifuddin)_
3. **Tagline approved?** Is "builders" accurate for machines KE supplies but doesn't make? _(Hatim, Saifuddin)_
4. **Real facts:** years, kitchens delivered, clients, the 1997 / HS Trading story, fabrication location. Needed for About and Home. _(Client via Affan)_
5. **Is kitchenengineering.org retired?** Do we own it to redirect? _(Client via Affan)_

Design values (Omar):

6. **Final colours:** gradient stops, confirm Amber and Light Grey hex (deck labels every swatch `#fe0000`), CMYK yellow typo (Y10 → Y100).
7. **Accessible red:** approve a darker Crimson Deep (proposed `#D40000`) for links and button text, since `#FE0000` fails AA at normal sizes.
8. **Button shape:** square (playbook rule) vs pill (deck mock-ups).
9. **Body font** for long text, if Montech is too tiring.

Files we need before Phase 6 design starts:

10. **Logo SVGs:** lockup, mark, wordmark, in red, white, and one-colour; gradient version.
11. **Simplified favicon/small mark** (the knobs close up below ~78 px).
12. **Font files and web licences** for Elegtro Volt and Montech V03 (WOFF2), with character coverage confirmed.
13. **Real photography:** crew, workshop, finished kitchens, owners (with consent), and product shots in the dark studio style. Every image in both PDFs is an AI concept.
14. **Contact details:** WhatsApp, phone, address, enquiry email (still placeholders).

Project decisions (Usama):

15. **Customer-type navigation** (cafe, restaurant, bakery, hotel, cloud kitchen): add to the sitemap (e.g. `/for/[type]` or a filter on `/products`), or defer?
16. **Process page** (visit → design → build → install → support): bring the deferred Services page forward, or put the process on Home/About?
17. **Testimonials/reviews:** add a content type (named, dated, with permission), or keep proof inside case studies only?

Not included in either PDF yet: a website design system, an icon set, a motion and sound guide, editable templates.
