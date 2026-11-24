import { Chakra_Petch, Inter, Sora } from "next/font/google";

/*
 * Public site type. Stand-ins until the brand fonts are licensed for the web (docs/07 §5):
 * Sora for headings and labels, Chakra Petch for the header menu only, Inter for body.
 */
const head = Sora({
  weight: ["200", "300", "400", "500"],
  subsets: ["latin"],
  variable: "--font-head",
  display: "swap",
});
const label = Sora({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-label",
  display: "swap",
});
const nav = Chakra_Petch({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-nav",
  display: "swap",
});
const body = Inter({
  weight: ["300", "400", "500"],
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

/** Class names that define the four font variables; put on the public site's root element. */
export const siteFonts = [head, label, nav, body].map((f) => f.variable).join(" ");

/*
 * Admin type: same families as the public site, with weights that work at dashboard sizes
 * (the public Sora is 200/300, too light for dense UI).
 */
const adminHead = Sora({
  weight: ["500", "600"],
  subsets: ["latin"],
  variable: "--font-admin-head",
  display: "swap",
});
const adminLabel = Chakra_Petch({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-admin-label",
  display: "swap",
});
const adminBody = Inter({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-admin-body",
  display: "swap",
});

export const adminFonts = [adminHead, adminLabel, adminBody].map((f) => f.variable).join(" ");
