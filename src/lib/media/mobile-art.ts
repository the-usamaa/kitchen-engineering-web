/**
 * Portrait versions of the big full-screen pictures, made for phones (docs/08-motion.md, "Mobile
 * art"). A wide photo cropped to a tall phone screen is blown up and goes soft, so on screens up
 * to 760 px wide these are shown instead: the same scene recomposed for a tall frame, with the
 * lower part left empty for the text. Keyed by the wide picture's path. Add a pair here, put the
 * portrait file next to it in an `m/` folder, run `npm run images`.
 */
export const MOBILE_ART: Readonly<Record<string, string>> = {
  "/home/rebrand-2.jpg": "/home/m/rebrand-2.jpg",
  "/home/hero-equipment.jpg": "/home/m/hero-equipment.jpg",
  "/home/hero-build-2.jpg": "/home/m/hero-build-2.jpg",
  "/site/about-team.jpg": "/site/m/about-team.jpg",
  "/site/b2b-hero.jpg": "/site/m/b2b-hero.jpg",
  "/site/contact-hero.jpg": "/site/m/contact-hero.jpg",
  "/site/faq-hero.jpg": "/site/m/faq-hero.jpg",
  "/site/services-hero.jpg": "/site/m/services-hero.jpg",
};

/** Media query the portrait picture applies to (same as the hero's phone layout). */
export const MOBILE_ART_QUERY = "(max-width: 760px)";

/** Where the subject sits in each portrait picture, so the phone's side crop never cuts it. */
export const MOBILE_FOCUS: Readonly<Record<string, string>> = {
  "/home/rebrand-2.jpg": "82% 50%",
  "/home/hero-build-2.jpg": "80% 50%",
};
