import { type SettingsKey, type SettingsValue } from "@/lib/validation/settings";

/** Contact details are placeholders until the client supplies real ones. */
export const seedSettings: { [K in SettingsKey]: SettingsValue<K> } = {
  general: {
    siteName: "Kitchen Engineering",
    tagline: "Commercial kitchen equipment and turnkey kitchen projects across Pakistan",
    titleTemplate: "%s | Kitchen Engineering",
    logoLightId: null,
    logoDarkId: null,
    faviconId: null,
  },
  contact: {
    email: "info@example.com",
    phone: "+92 21 0000 0000",
    whatsappNumber: "923000000000",
    addressLines: ["Placeholder address line 1", "Placeholder address line 2"],
    city: "Karachi",
    country: "Pakistan",
    mapEmbedUrl: null,
    openingHours: [
      { days: "Monday – Saturday", hours: "10:00 – 19:00" },
      { days: "Sunday", hours: "Closed" },
    ],
  },
  whatsapp: {
    messageTemplate:
      "Hi Kitchen Engineering, I'm interested in {title}. I found it on your website: {url}",
  },
  social: { links: [] },
  navigation: {
    header: [
      { label: "Products", url: "/products" },
      { label: "Case Studies", url: "/case-studies" },
      { label: "B2B", url: "/b2b" },
      { label: "About", url: "/about" },
      { label: "FAQs", url: "/faqs" },
    ],
    headerCta: { label: "Get a quote", url: "/contact" },
    footerGroups: [
      {
        heading: "Company",
        items: [
          { label: "About", url: "/about" },
          { label: "Case Studies", url: "/case-studies" },
          { label: "Contact", url: "/contact" },
        ],
      },
      {
        heading: "Catalogue",
        items: [
          { label: "All products", url: "/products" },
          { label: "Coffee Machines", url: "/products/coffee-machines" },
          { label: "Deck Ovens", url: "/products/deck-ovens" },
        ],
      },
      {
        heading: "Legal",
        items: [
          { label: "Privacy Policy", url: "/privacy-policy" },
          { label: "Terms", url: "/terms" },
        ],
      },
    ],
  },
  listings: {
    productsHeading: "Commercial kitchen equipment",
    productsIntro:
      "Ovens, coffee machines, grills, blenders and more for restaurants, cafés, hotels and bakeries, delivered across Pakistan.",
    productsSeoDescription:
      "Browse commercial kitchen equipment: deck ovens, coffee machines, waffle makers, toasters, panini grills, blenders and slush machines.",
    caseStudiesHeading: "Our projects",
    caseStudiesIntro: "Commercial kitchens we have designed, equipped and installed.",
    caseStudiesSeoDescription:
      "Commercial kitchen projects by Kitchen Engineering for restaurants, hotels and cafés across Pakistan.",
  },
  seoDefaults: {
    defaultDescription:
      "Commercial kitchen equipment, design and installation in Karachi with delivery and service across Pakistan.",
    defaultOgImageId: null,
  },
  analytics: {
    ga4MeasurementId: "",
    gscVerification: "",
    bingVerification: "",
    clarityProjectId: "",
  },
  cookieBanner: {
    enabled: true,
    text: "We use cookies for analytics to understand how visitors use this site.",
    acceptLabel: "Accept",
    declineLabel: "Decline",
  },
  robots: { allowIndexing: false },
};
