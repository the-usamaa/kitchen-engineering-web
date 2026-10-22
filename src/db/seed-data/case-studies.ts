import type { Metric } from "@/lib/validation/case-study";

export type SeedCaseStudy = {
  slug: string;
  title: string;
  clientName: string;
  industry: string;
  location: string;
  summary: string;
  challenge: string;
  solution: string;
  results: string;
  metrics: Metric[];
  servicesProvided: string[];
  projectDate: string;
  duration: string;
  testimonialQuote: string;
  testimonialAuthor: string;
  testimonialRole: string;
  featured: boolean;
};

/** Fictional sample projects — replace with real ones before launch (docs/06 checklist). */
export const seedCaseStudies: SeedCaseStudy[] = [
  {
    slug: "specialty-cafe-fit-out-karachi",
    title: "Specialty café fit-out in DHA, Karachi",
    clientName: "Sample Café Co.",
    industry: "Café",
    location: "Karachi",
    summary:
      "A full espresso bar and pastry kitchen delivered in six weeks for a new specialty café.",
    challenge:
      "<p>A narrow shop-front unit had to fit an espresso bar, a pastry station and storage without slowing service.</p>",
    solution:
      "<p>We designed a linear bar with a two-group espresso machine, on-demand grinders and under-counter refrigeration, plus a compact deck oven for in-house pastries.</p>",
    results: "<p>The café opened on schedule and serves over 300 cups a day at peak.</p>",
    metrics: [
      { label: "Cups per day at peak", value: "300+" },
      { label: "Design to opening", value: "6 weeks" },
    ],
    servicesProvided: ["Kitchen design", "Equipment supply", "Installation"],
    projectDate: "2026-03-01",
    duration: "6 weeks",
    testimonialQuote: "They planned the bar around how our baristas actually work.",
    testimonialAuthor: "Sample owner",
    testimonialRole: "Founder",
    featured: true,
  },
  {
    slug: "bakery-production-kitchen-lahore",
    title: "Production kitchen for a growing bakery in Lahore",
    clientName: "Sample Bakers",
    industry: "Bakery",
    location: "Lahore",
    summary:
      "A three-deck production line that doubled daily bread output for a bakery chain's central kitchen.",
    challenge: "<p>Demand from new branches outgrew a single-deck oven and manual proofing.</p>",
    solution:
      "<p>We installed three-deck electric ovens with steam, a proofer and custom stainless-steel benches.</p>",
    results: "<p>Daily output doubled without adding a second shift.</p>",
    metrics: [{ label: "Daily output", value: "2×" }],
    servicesProvided: ["Equipment supply", "Stainless steel fabrication", "Installation"],
    projectDate: "2025-11-15",
    duration: "10 weeks",
    testimonialQuote: "Output doubled and the team settled in within a week.",
    testimonialAuthor: "Sample manager",
    testimonialRole: "Operations Manager",
    featured: true,
  },
  {
    slug: "hotel-breakfast-buffet-islamabad",
    title: "Hotel breakfast buffet upgrade in Islamabad",
    clientName: "Sample Hotel",
    industry: "Hospitality",
    location: "Islamabad",
    summary: "Conveyor toasters, waffle stations and bean-to-cup coffee for a 200-cover breakfast.",
    challenge: "<p>Long queues at the toast and coffee stations during the breakfast peak.</p>",
    solution:
      "<p>We added conveyor toasters, two waffle stations and self-service bean-to-cup machines.</p>",
    results: "<p>Average queue time at breakfast fell noticeably in the first month.</p>",
    metrics: [{ label: "Covers per breakfast", value: "200" }],
    servicesProvided: ["Equipment supply", "Installation"],
    projectDate: "2025-08-20",
    duration: "3 weeks",
    testimonialQuote: "Breakfast service finally keeps up with the guests.",
    testimonialAuthor: "Sample chef",
    testimonialRole: "Executive Chef",
    featured: false,
  },
];
