import type { CodedPageKey } from "@/config/constants";

/** One row per static page: name, URL slug and SEO. Layout and copy are coded. */
export const seedCodedPages: Record<
  CodedPageKey,
  { title: string; slug: string; seoDescription: string }
> = {
  home: {
    title: "Home",
    slug: "home",
    seoDescription:
      "Commercial kitchen equipment and turnkey kitchen projects in Karachi, delivered and installed across Pakistan.",
  },
  about: {
    title: "About",
    slug: "about",
    seoDescription:
      "Kitchen Engineering supplies, designs and installs commercial kitchens from Karachi for businesses across Pakistan.",
  },
  b2b: {
    title: "Commercial Kitchen Setup",
    slug: "commercial-kitchen-setup",
    seoDescription:
      "Turnkey commercial kitchen design, fabrication, equipment supply and installation for restaurants, hotels and institutions in Pakistan.",
  },
  contact: {
    title: "Contact",
    slug: "contact",
    seoDescription:
      "Contact Kitchen Engineering in Karachi for equipment quotes, kitchen projects and after-sales service.",
  },
  faqs: {
    title: "FAQs",
    slug: "faqs",
    seoDescription:
      "Answers to common questions about ordering, delivery, installation and warranty for commercial kitchen equipment.",
  },
  privacy: {
    title: "Privacy Policy",
    slug: "privacy-policy",
    seoDescription: "How Kitchen Engineering collects, uses and protects your personal data.",
  },
  terms: {
    title: "Terms",
    slug: "terms",
    seoDescription: "Terms of use for the Kitchen Engineering website.",
  },
};
