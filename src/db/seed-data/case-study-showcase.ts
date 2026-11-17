import path from "node:path";

import type { Chapter, Metric } from "@/lib/validation/case-study";

export type ShowcaseStudy = {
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
  /** One line per story photo, in order: challenge, build, result. */
  lines: [string, string, string];
  alts: Record<Photo, string>;
};

export const PHOTOS = ["cover", "before", "build", "result", "detail"] as const;
export type Photo = (typeof PHOTOS)[number];
export type { Chapter };

export const showcaseImage = (slug: string, photo: Photo) =>
  path.join(process.cwd(), "src/db/seed-data/case-study-images", slug, `${photo}.jpg`);

/**
 * Fictional sample projects with AI-generated placeholder photography (Google Flow).
 * Replace with real projects, real photos and consented client quotes before launch.
 */
export const showcaseStudies: ShowcaseStudy[] = [
  {
    slug: "gulshan-restaurant-kitchen",
    title: "Gulshan restaurant",
    clientName: "Sample Restaurant",
    industry: "Restaurant",
    location: "Gulshan-e-Iqbal, Karachi",
    summary: "A 120-seat kitchen, rebuilt around a live dining room.",
    challenge:
      "<p>Two cooks on a small, tired line could not keep up with a growing dining room, and the restaurant could not close to rebuild.</p>",
    solution:
      "<p>New hood, cooking line and prep area, fabricated in our workshop and fitted in stages around service.</p>",
    results: "<p>A full line on the first night, with no service days lost.</p>",
    metrics: [
      { value: "9", label: "Weeks" },
      { value: "3", label: "Cooks on the line" },
      { value: "0", label: "Service days lost" },
    ],
    servicesProvided: ["Design", "Fabrication", "Installation"],
    projectDate: "2026-03-01",
    duration: "9 weeks",
    testimonialQuote: "",
    testimonialAuthor: "",
    testimonialRole: "",
    featured: true,
    lines: [
      "A small line, a busy room.",
      "Drawn first, then welded.",
      "A full line, on the first night.",
    ],
    alts: {
      cover: "A cook working a wok over a flame in the finished restaurant kitchen",
      before: "The old restaurant kitchen before the rebuild",
      build: "A welder joining a stainless steel counter in the workshop",
      result: "A full crew working the new cooking line at dinner service",
      detail: "A stainless steel gas range with a pan on a lit flame",
    },
  },
  {
    slug: "dha-coffee-bar",
    title: "DHA coffee bar",
    clientName: "Sample Café",
    industry: "Café",
    location: "DHA Phase 6, Karachi",
    summary: "A coffee bar that keeps pace at the morning rush.",
    challenge:
      "<p>A bare, narrow shopfront had to hold an espresso bar, a pastry display and storage.</p>",
    solution:
      "<p>A linear bar with a two-group espresso machine and grinders, set at the right working height for one barista.</p>",
    results:
      "<p>The café opened on schedule and handles the morning queue without a second barista.</p>",
    metrics: [
      { value: "6", label: "Weeks, design to opening" },
      { value: "2", label: "Group espresso line" },
      { value: "300", label: "Cups at peak, per day" },
    ],
    servicesProvided: ["Design", "Equipment", "Installation"],
    projectDate: "2026-01-01",
    duration: "6 weeks",
    testimonialQuote: "They planned the bar around how our baristas actually work.",
    testimonialAuthor: "Sample owner",
    testimonialRole: "Founder",
    featured: true,
    lines: ["An empty unit, a long queue.", "Set in place by hand.", "Ready for the morning rush."],
    alts: {
      cover: "The finished coffee bar with an espresso machine and pastry display",
      before: "The empty shopfront unit before fit-out",
      build: "Installers positioning an espresso machine on the new counter",
      result: "A barista pulling a shot during the morning rush",
      detail: "Espresso pouring into a white cup",
    },
  },
  {
    slug: "clifton-banquet-kitchen",
    title: "Clifton banquet kitchen",
    clientName: "Sample Hotel",
    industry: "Hotel",
    location: "Clifton, Karachi",
    summary: "A banquet kitchen drawn around how the brigade moves.",
    challenge:
      "<p>A large, dated hotel kitchen with worn equipment and an awkward flow between prep, cooking and the pass.</p>",
    solution:
      "<p>Combi ovens, a central prep island, a new hood and ducting, and a cooking line laid out for banquet service.</p>",
    results: "<p>A brigade that plates 400 covers without crossing paths.</p>",
    metrics: [
      { value: "400", label: "Covers per service" },
      { value: "8", label: "Combi ovens" },
      { value: "12", label: "Weeks" },
    ],
    servicesProvided: ["Design", "Fabrication", "Installation", "Service"],
    projectDate: "2025-11-01",
    duration: "12 weeks",
    testimonialQuote: "",
    testimonialAuthor: "",
    testimonialRole: "",
    featured: false,
    lines: [
      "Old kitchen, big events.",
      "Hood and ducting, first.",
      "Four hundred covers, one pass.",
    ],
    alts: {
      cover: "A hotel banquet kitchen with combi ovens and a steel prep island",
      before: "The dated hotel kitchen before renovation",
      build: "Workers installing a stainless steel exhaust hood over the cooking line",
      result: "A brigade plating dishes along a long steel pass",
      detail: "The open door of a stainless steel combi oven with roasted food inside",
    },
  },
  {
    slug: "lahore-bakery-production",
    title: "Lahore bakery",
    clientName: "Sample Bakers",
    industry: "Bakery",
    location: "Lahore",
    summary: "A production bakery, fabricated in-house and fitted beside the ovens.",
    challenge: "<p>Demand from new branches outgrew a single old oven and wooden tables.</p>",
    solution:
      "<p>Three-deck ovens, a proofer and stainless steel benches and racks made in our workshop.</p>",
    results: "<p>Daily bread output doubled from the same floor area.</p>",
    metrics: [
      { value: "2", label: "Times the daily output" },
      { value: "3", label: "Deck ovens" },
      { value: "16", label: "Tray proofer" },
    ],
    servicesProvided: ["Fabrication", "Equipment", "Installation"],
    projectDate: "2025-08-01",
    duration: "8 weeks",
    testimonialQuote: "",
    testimonialAuthor: "",
    testimonialRole: "",
    featured: false,
    lines: ["One oven, too much demand.", "Cut and bent to size.", "Twice the bread, same floor."],
    alts: {
      cover: "A production bakery with deck ovens and racks of fresh bread",
      before: "The cramped old bakery kitchen with a single oven",
      build: "A fabricator measuring stainless steel for a bakery table",
      result: "Fresh loaves cooling on tall steel racks",
      detail: "Floury hands scoring a round loaf on a steel bench",
    },
  },
  {
    slug: "nazimabad-cloud-kitchen",
    title: "Nazimabad cloud kitchen",
    clientName: "Sample Cloud Kitchen",
    industry: "Cloud kitchen",
    location: "North Nazimabad, Karachi",
    summary: "A cloud kitchen laid out for delivery speed.",
    challenge: "<p>A bare industrial shell with no services, to become a delivery kitchen.</p>",
    solution:
      "<p>One cooking line, packing shelves next to the pass, and a hood sized for the real load.</p>",
    results: "<p>Orders go from the pan to the rider's bag in minutes.</p>",
    metrics: [
      { value: "3", label: "Weeks, order to open" },
      { value: "1", label: "Line, cook to pack" },
      { value: "4", label: "Delivery brands from one kitchen" },
    ],
    servicesProvided: ["Design", "Fabrication", "Installation"],
    projectDate: "2025-10-01",
    duration: "3 weeks",
    testimonialQuote: "",
    testimonialAuthor: "",
    testimonialRole: "",
    featured: false,
    lines: [
      "A bare room, a tight deadline.",
      "Wired and shelved in days.",
      "Pan to rider in minutes.",
    ],
    alts: {
      cover: "The finished cloud kitchen with a steel cooking line and delivery shelving",
      before: "The empty concrete shell before the kitchen fit-out",
      build: "An electrician and a fitter mounting shelving and wiring the kitchen",
      result: "Cooks and packers working at night beside the delivery pass",
      detail: "Sealed takeaway containers lined up under heat lamps",
    },
  },
];
