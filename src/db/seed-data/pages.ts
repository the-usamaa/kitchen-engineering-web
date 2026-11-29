import type { CodedPageKey } from "@/config/constants";
import { SERVICES, SERVICE_KEYS, servicesCopy } from "@/content/services";

type SeedPage = {
  title: string;
  slug: string;
  seoTitle: string;
  seoDescription: string;
  focusKeyword: string | null;
  secondaryKeywords: string | null;
};

/**
 * One row per static page: name, URL slug and SEO, from the keyword research in
 * _reference/seo (plan: docs/superpowers/specs/2026-11-22-service-pages-seo-plan.md).
 * Layout and copy are coded. Titles are written in full, so the title template isn't added.
 */
export const seedCodedPages: Record<CodedPageKey, SeedPage> = {
  home: {
    title: "Home",
    slug: "home",
    seoTitle: "Commercial Kitchen Equipment & Setup in Pakistan | KE",
    seoDescription:
      "Commercial kitchen equipment, design, stainless steel fabrication and 24/7 service from Karachi, delivered and installed across Pakistan.",
    focusKeyword: "commercial kitchen equipment",
    secondaryKeywords:
      "commercial kitchen equipment karachi, commercial cooking equipment, restaurant kitchen equipment, restaurant equipment, commercial kitchen",
  },
  about: {
    title: "About",
    slug: "about",
    seoTitle: "About Kitchen Engineering | Commercial Kitchen Engineers",
    seoDescription:
      "Kitchen Engineering designs, fabricates, supplies and installs commercial kitchens from Karachi for restaurants, cafés, hotels and more across Pakistan.",
    focusKeyword: "commercial kitchen engineers",
    secondaryKeywords:
      "commercial kitchen solutions, kitchen equipment suppliers in pakistan, imported kitchen equipment",
  },
  services: {
    title: servicesCopy.seo.title,
    slug: servicesCopy.seo.slug,
    seoTitle: servicesCopy.seo.seoTitle,
    seoDescription: servicesCopy.seo.description,
    focusKeyword: servicesCopy.seo.focusKeyword,
    secondaryKeywords: servicesCopy.seo.secondaryKeywords,
  },
  b2b: {
    title: "Commercial Kitchen Setup",
    slug: "commercial-kitchen-setup",
    seoTitle: "Commercial Kitchen Setup in Pakistan | Kitchen Engineering",
    seoDescription:
      "Design, SS fabrication, ventilation, equipment and after-sales for restaurants, cafés, hotels, schools and hospitals. One window, one team.",
    focusKeyword: "commercial kitchen setup",
    secondaryKeywords:
      "commercial kitchen, restaurant kitchen equipment, restaurant setup, cafe setup, bakery setup, commercial kitchen installation, hotel kitchen equipment",
  },
  "service-cold-rooms": pageOf("coldroom"),
  "service-design": pageOf("design"),
  "service-fabrication": pageOf("fabrication"),
  "service-ventilation": pageOf("ventilation"),
  "service-ducting": pageOf("ducting"),
  "service-maintenance": pageOf("maintenance"),
  "service-pos": pageOf("pos"),
  contact: {
    title: "Contact",
    slug: "contact",
    seoTitle: "Contact Kitchen Engineering | Commercial Kitchens in Karachi",
    seoDescription:
      "Message Kitchen Engineering on WhatsApp or visit our DHA office in Karachi for kitchen quotes, site visits and 24/7 after-sales support.",
    focusKeyword: "commercial kitchen equipment karachi",
    secondaryKeywords: "kitchen equipment karachi, commercial kitchen engineers",
  },
  faqs: {
    title: "FAQs",
    slug: "faqs",
    seoTitle: "Commercial Kitchen FAQs | Kitchen Engineering",
    seoDescription:
      "Answers on kitchen setup, design, fabrication, ventilation, ducting and repair from Kitchen Engineering. Plain words, straight answers.",
    focusKeyword: "commercial kitchen setup",
    secondaryKeywords: "commercial kitchen equipment list, cafe setup cost in pakistan",
  },
  privacy: {
    title: "Privacy Policy",
    slug: "privacy-policy",
    seoTitle: "Privacy Policy | Kitchen Engineering",
    seoDescription:
      "How Kitchen Engineering collects, uses and protects your personal data when you enquire or use our website.",
    focusKeyword: null,
    secondaryKeywords: null,
  },
  terms: {
    title: "Terms",
    slug: "terms",
    seoTitle: "Terms of Use | Kitchen Engineering",
    seoDescription:
      "The terms for using the Kitchen Engineering website, including enquiries, content and liability.",
    focusKeyword: null,
    secondaryKeywords: null,
  },
};

function pageOf(key: (typeof SERVICE_KEYS)[number]): SeedPage {
  const s = SERVICES[key].seo;
  return {
    title: s.title,
    slug: s.slug,
    seoTitle: s.seoTitle,
    seoDescription: s.description,
    focusKeyword: s.focusKeyword,
    secondaryKeywords: s.secondaryKeywords,
  };
}
