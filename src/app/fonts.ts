import { Chakra_Petch, Inter, Sora } from "next/font/google";

/*
 * Public site type. Stand-ins until the brand fonts are licensed for the web (docs/07 §5):
 * Sora 200/300 for Elegtro Volt Light/Thin, Chakra Petch for Montech V03, Inter for body.
 */
const head = Sora({ weight: ["200", "300"], subsets: ["latin"], variable: "--font-head", display: "swap" });
const label = Chakra_Petch({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-label", display: "swap" });
const body = Inter({ weight: ["300", "400", "500"], subsets: ["latin"], variable: "--font-body", display: "swap" });

/** Class names that define the three font variables; put on the public site's root element. */
export const siteFonts = [head, label, body].map((f) => f.variable).join(" ");
