import type { CodedPageKey } from "@/config/constants";
import type { PageFields } from "@/config/page-fields";
import type { Sections } from "@/lib/validation/blocks";

type SeedCodedPage<K extends CodedPageKey> = {
  title: string;
  slug: string;
  seoDescription: string;
  fields: PageFields<K>;
};

const quoteCta = { label: "Request a quote", url: "/contact" };

export const seedCodedPages: { [K in CodedPageKey]: SeedCodedPage<K> } = {
  home: {
    title: "Home",
    slug: "home",
    seoDescription:
      "Commercial kitchen equipment and turnkey kitchen projects in Karachi, delivered and installed across Pakistan.",
    fields: {
      heroHeading: "Commercial kitchens, engineered end to end",
      heroSubheading:
        "Equipment, design and installation for restaurants, cafés, bakeries and hotels — from Karachi to anywhere in Pakistan.",
      heroImageId: null,
      heroPrimaryCta: { label: "Browse equipment", url: "/products" },
      heroSecondaryCta: { label: "Plan a kitchen", url: "/b2b" },
      introHeading: "One partner from layout to first service",
      introBody:
        "<p>We supply the equipment, design the workflow and install it — so your kitchen opens on time and runs the way your menu needs.</p>",
      highlights: [
        { title: "Nationwide delivery", text: "Delivery and installation across Pakistan." },
        { title: "Turnkey projects", text: "Layout, fabrication, equipment and commissioning." },
        { title: "After-sales service", text: "Maintenance and spare parts after handover." },
      ],
      categoriesHeading: "Shop by category",
      productsHeading: "Featured equipment",
      caseStudiesHeading: "Kitchens we have built",
      ctaHeading: "Planning a new kitchen?",
      ctaText: "Tell us about your menu and space and we will propose a layout and equipment list.",
      ctaButton: quoteCta,
    },
  },
  about: {
    title: "About",
    slug: "about",
    seoDescription:
      "Kitchen Engineering supplies, designs and installs commercial kitchens from Karachi for businesses across Pakistan.",
    fields: {
      heroHeading: "About Kitchen Engineering",
      heroSubheading: "Karachi-based specialists in commercial kitchen equipment and projects.",
      heroImageId: null,
      storyHeading: "Our story",
      storyBody:
        "<p>Placeholder company story — to be replaced with the client's own history, team and approach.</p>",
      storyImageId: null,
      stats: [
        { value: "—", label: "Kitchens delivered" },
        { value: "—", label: "Cities served" },
        { value: "—", label: "Years in business" },
      ],
      values: [
        { title: "Practical design", text: "Layouts built around how your team actually cooks." },
        { title: "Honest advice", text: "The right equipment for your volume, not the priciest." },
      ],
      ctaHeading: "Work with us",
      ctaText: "Talk to our team about equipment or a full kitchen project.",
      ctaButton: quoteCta,
    },
  },
  b2b: {
    title: "B2B & Turnkey Projects",
    slug: "b2b",
    seoDescription:
      "Turnkey commercial kitchen design, fabrication, equipment supply and installation for restaurants, hotels and institutions in Pakistan.",
    fields: {
      heroHeading: "Turnkey commercial kitchen projects",
      heroSubheading:
        "From concept drawings to commissioning — one team for design, fabrication, supply and installation.",
      heroImageId: null,
      servicesHeading: "What we deliver",
      services: [
        {
          title: "Kitchen design & layout",
          text: "Workflow-led layouts and 2D/3D drawings that meet your menu and space.",
          imageId: null,
        },
        {
          title: "Stainless steel fabrication",
          text: "Custom tables, sinks, hoods and racking built to your drawings.",
          imageId: null,
        },
        {
          title: "Equipment supply",
          text: "Cooking, baking, beverage and refrigeration equipment sourced to spec.",
          imageId: null,
        },
        {
          title: "Installation & commissioning",
          text: "Site installation, testing and staff handover anywhere in Pakistan.",
          imageId: null,
        },
      ],
      processHeading: "How a project runs",
      processSteps: [
        {
          title: "Consultation",
          text: "We learn your menu, volumes, budget and site constraints.",
        },
        { title: "Design", text: "Layout and equipment schedule for your approval." },
        {
          title: "Build & supply",
          text: "Fabrication and procurement, tracked against a timeline.",
        },
        { title: "Install & train", text: "Installation, commissioning and staff training." },
      ],
      sectorsHeading: "Sectors we serve",
      sectors: ["Restaurants", "Cafés", "Bakeries", "Hotels", "Hospitals", "Corporate cafeterias"],
      formHeading: "Start your project",
      formIntro: "Share a few details and our projects team will get back to you.",
    },
  },
  contact: {
    title: "Contact",
    slug: "contact",
    seoDescription:
      "Contact Kitchen Engineering in Karachi for equipment quotes, kitchen projects and after-sales service.",
    fields: {
      heroHeading: "Contact us",
      introText:
        "Questions about equipment, a quote or a full kitchen project? We're here to help.",
      formHeading: "Send us a message",
      formIntro: "We usually reply within one working day.",
      showMap: true,
      showOpeningHours: true,
      privacyNotice:
        "We only use your details to respond to your enquiry. See our Privacy Policy for more.",
    },
  },
  faqs: {
    title: "FAQs",
    slug: "faqs",
    seoDescription:
      "Answers to common questions about ordering, delivery, installation and warranty for commercial kitchen equipment.",
    fields: {
      heroHeading: "Frequently asked questions",
      introText: "Ordering, delivery, installation and after-sales — the questions we hear most.",
      items: [
        {
          question: "Do you deliver outside Karachi?",
          answer: "<p>Yes, we deliver and install across Pakistan.</p>",
          category: "Delivery",
        },
        {
          question: "Why don't all products show a price?",
          answer:
            "<p>Prices depend on configuration and current import costs, so some items are quoted on request. Send an enquiry or WhatsApp us for a quote.</p>",
          category: "Ordering",
        },
        {
          question: "Can you design the whole kitchen, not just supply equipment?",
          answer: "<p>Yes — see our B2B & Turnkey Projects page.</p>",
          category: "Projects",
        },
        {
          question: "Do you provide after-sales service?",
          answer: "<p>Yes, we offer maintenance and spare parts after installation.</p>",
          category: "Service",
        },
      ],
      contactPrompt: "Didn't find your answer?",
      contactCta: { label: "Contact us", url: "/contact" },
    },
  },
};

type SeedGenericPage = {
  title: string;
  slug: string;
  heroHeading: string;
  seoDescription: string;
  sections: Sections;
};

export const seedGenericPages: SeedGenericPage[] = [
  {
    title: "Privacy Policy",
    slug: "privacy-policy",
    heroHeading: "Privacy Policy",
    seoDescription: "How Kitchen Engineering collects, uses and protects your personal data.",
    sections: [
      {
        id: "intro",
        type: "rich_text",
        body: "<p>Placeholder privacy policy — the final text must be supplied or approved by the client.</p><h2>What we collect</h2><p>When you send an enquiry we collect your name, email, phone number and message so we can respond.</p><h2>Analytics</h2><p>With your consent we use Google Analytics and Microsoft Clarity to understand how the site is used.</p>",
      },
    ],
  },
  {
    title: "Terms",
    slug: "terms",
    heroHeading: "Terms of Use",
    seoDescription: "Terms of use for the Kitchen Engineering website.",
    sections: [
      {
        id: "intro",
        type: "rich_text",
        body: "<p>Placeholder terms — the final text must be supplied or approved by the client.</p>",
      },
    ],
  },
];
