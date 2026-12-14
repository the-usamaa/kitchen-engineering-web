import { type SettingsKey, type SettingsValue } from "@/lib/validation/settings";

/** Contact details are from the live site, kitchenengineering.com.pk (checked Nov 18 2026). */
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
    email: "info@kitchenengineering.com.pk",
    phone: "+92 315 3000476",
    whatsappNumber: "923153000476",
    addressLines: ["Plots 4 & 8, E, 98 Main Korangi Road", "P&T Society, Sector 31-D, Korangi"],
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
  social: {
    links: [
      { network: "facebook", url: "https://www.facebook.com/profile.php?id=61581473608923" },
      { network: "instagram", url: "https://www.instagram.com/kitchenengineering.pk" },
      { network: "linkedin", url: "https://www.linkedin.com/in/kitchen-engineering-72b566389" },
      { network: "youtube", url: "https://youtube.com/@kitchen.engineering" },
    ],
  },
  navigation: {
    header: [
      { label: "Catalogue", url: "/products" },
      { label: "Services", url: "/services" },
      { label: "Case Studies", url: "/case-studies" },
      { label: "About", url: "/about" },
      { label: "Blog", url: "/blog" },
    ],
    headerCta: { label: "Get a quote", url: "/contact" },
    footerGroups: [
      {
        heading: "Company",
        items: [
          { label: "About", url: "/about" },
          { label: "Services", url: "/services" },
          { label: "Case Studies", url: "/case-studies" },
          { label: "Blog", url: "/blog" },
          { label: "FAQs", url: "/faqs" },
          { label: "Contact", url: "/contact" },
        ],
      },
      {
        heading: "Services",
        items: [
          { label: "Commercial kitchen setup", url: "/services/commercial-kitchen-setup" },
          { label: "Cold rooms", url: "/services/cold-rooms" },
          { label: "Design and layouts", url: "/services/commercial-kitchen-design" },
          { label: "Stainless steel fabrication", url: "/services/stainless-steel-fabrication" },
          { label: "Hoods and ventilation", url: "/services/kitchen-exhaust-hood" },
          { label: "Kitchen ducting", url: "/services/kitchen-ducting" },
          { label: "Maintenance and repair", url: "/services/commercial-kitchen-maintenance" },
          { label: "POS systems", url: "/services/restaurant-pos-system" },
        ],
      },
      {
        heading: "Catalogue",
        items: [
          { label: "All equipment", url: "/products" },
          { label: "Coffee Machines", url: "/products/coffee-machines" },
          { label: "Waffle & Donut Machines", url: "/products/waffle-donut-machines" },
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
  testimonials: { enabled: false, heading: "In their words." },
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
    enabled: false,
    text: "We use cookies for analytics to understand how visitors use this site.",
    acceptLabel: "Accept",
    declineLabel: "Decline",
  },
  maintenance: { enabled: false, mode: "maintenance", heading: "", message: "", showContact: true },
  robots: { allowIndexing: false },
};
