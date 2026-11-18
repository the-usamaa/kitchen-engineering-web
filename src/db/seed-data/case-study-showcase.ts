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
  /** One search-friendly heading per story row, in order: challenge, build, result. */
  headings: [string, string, string];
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
      "<p>This Gulshan-e-Iqbal restaurant had outgrown its kitchen. Two cooks worked a small, worn cooking line, and on busy evenings the dining room waited on the pass. The owners needed a bigger commercial kitchen, but closing to rebuild would have cost them their regulars.</p><p>The brief was clear: more capacity, a better restaurant kitchen layout, a properly sized exhaust hood, and no lost service days.</p>",
    solution:
      "<p>We designed the new kitchen layout first, then fabricated the stainless steel counters, cooking line and exhaust hood in our Karachi workshop while the restaurant kept trading. Installation followed in stages, one zone at a time.</p><ul><li>Commercial exhaust hood and ducting sized for the gas line</li><li>Gas range, fryers and a wok station</li><li>Stainless steel prep tables, sinks and shelving made to size</li><li>Staged installation around dinner service</li></ul>",
    results:
      "<p>The new cooking line was in use on the first night with a full crew of three cooks, and no service days were lost across nine weeks of work. Tickets leave the pass faster, and the kitchen runs cooler thanks to the correctly sized hood.</p><p>Planning a restaurant kitchen in Karachi or elsewhere in Pakistan? Kitchen Engineering designs, fabricates and installs commercial kitchens across Pakistan, end to end.</p>",
    metrics: [
      { value: "9", label: "Weeks" },
      { value: "3", label: "Cooks on the line" },
      { value: "0", label: "Service days lost" },
    ],
    servicesProvided: ["Design", "Fabrication", "Installation"],
    projectDate: "2026-03-01",
    duration: "9 weeks",
    testimonialQuote:
      "The new line kept up with a full dining room from the first night, and we never had to close.",
    testimonialAuthor: "Sample owner",
    testimonialRole: "Restaurant owner",
    featured: true,
    headings: [
      "The challenge: a 120-seat restaurant kitchen that could not close",
      "Our solution: custom stainless steel kitchen fabrication in Karachi",
      "The result: a full cooking line on night one, no service days lost",
    ],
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
      "<p>A bare, narrow shopfront in DHA Phase 6 had to hold an espresso bar, a pastry display and storage, with a single barista on shift at the start.</p><p>Every metre mattered. The café needed a coffee shop layout that kept machine, grinders, fridge and till within one step of each other.</p>",
    solution:
      "<p>We planned a linear bar around the way the barista actually moves, set the counter at the right working height, and fitted a two-group espresso machine with grinders, an under-counter fridge and a pastry display.</p><ul><li>Two-group commercial espresso machine and grinders</li><li>Custom stainless steel and timber counter</li><li>Under-counter refrigeration and pastry display</li><li>Plumbing, power and drainage for the bar</li></ul>",
    results:
      "<p>The café opened on schedule, six weeks after design began, and serves up to 300 cups on a peak day without a second barista behind the bar.</p><p>Planning café equipment around the workflow keeps queues short and staffing lean. Kitchen Engineering designs, fabricates and installs commercial kitchens across Pakistan, end to end.</p>",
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
    headings: [
      "The challenge: a narrow DHA shopfront for a full coffee bar",
      "Our solution: a linear espresso bar built around one barista",
      "The result: a café that handles the morning rush, opened on schedule",
    ],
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
      "<p>A large hotel in Clifton ran its banquets from a dated kitchen with worn equipment. Prep, cooking and the pass sat in awkward places, so cooks crossed paths and plates waited.</p><p>The hotel needed a banquet kitchen design that could serve large events reliably, without a long shutdown.</p>",
    solution:
      "<p>We drew the kitchen around the brigade's movement from prep to cooking to the pass, and installed the extraction first so the cooking line could follow.</p><ul><li>Commercial exhaust hood and ducting, installed first</li><li>Eight combi ovens for banquet volume</li><li>Central stainless steel prep island</li><li>New cooking line and a long heated pass</li></ul>",
    results:
      "<p>The brigade now plates 400 covers per service without crossing paths. The project took twelve weeks and gives the hotel's events team a kitchen it can trust with large functions.</p><p>Renovating a hotel or catering kitchen in Pakistan? Kitchen Engineering designs, fabricates and installs commercial kitchens across Pakistan, end to end.</p>",
    metrics: [
      { value: "400", label: "Covers per service" },
      { value: "8", label: "Combi ovens" },
      { value: "12", label: "Weeks" },
    ],
    servicesProvided: ["Design", "Fabrication", "Installation", "Service"],
    projectDate: "2025-11-01",
    duration: "12 weeks",
    testimonialQuote:
      "Our brigade moves in one direction now, and banquet plating is calmer and faster.",
    testimonialAuthor: "Sample chef",
    testimonialRole: "Executive Chef",
    featured: false,
    headings: [
      "The challenge: a dated hotel banquet kitchen with poor flow",
      "Our solution: combi ovens, a central prep island and new ducting",
      "The result: 400 covers plated from a single pass",
    ],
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
    challenge:
      "<p>Demand from new branches had outgrown this Lahore bakery's single old oven and wooden worktables. Output was capped, hygiene was hard to maintain, and the floor was cramped.</p><p>The goal was a production bakery that could double output without moving premises.</p>",
    solution:
      "<p>We specified and installed three deck ovens and a tray proofer, and fabricated the stainless steel benches, racks and trolleys in our own workshop, cut to fit the floor.</p><ul><li>Three-deck bakery ovens</li><li>16-tray proofer</li><li>Stainless steel work benches, racks and trolleys</li><li>Layout planned for a one-way flow from dough to oven</li></ul>",
    results:
      "<p>Daily bread output doubled from the same floor area, in eight weeks. Stainless steel surfaces are easier to clean, and the flow from dough to oven to cooling rack now runs one way.</p><p>Scaling up a bakery or food production unit? Kitchen Engineering designs, fabricates and installs commercial kitchens across Pakistan, end to end.</p>",
    metrics: [
      { value: "2", label: "Times the daily output" },
      { value: "3", label: "Deck ovens" },
      { value: "16", label: "Tray proofer" },
    ],
    servicesProvided: ["Fabrication", "Equipment", "Installation"],
    projectDate: "2025-08-01",
    duration: "8 weeks",
    testimonialQuote:
      "We doubled output in the same space, and the steel benches are far easier to keep clean.",
    testimonialAuthor: "Sample manager",
    testimonialRole: "Production Manager",
    featured: false,
    headings: [
      "The challenge: new branches outgrew one oven and wooden tables",
      "Our solution: deck ovens, a proofer and bakery benches made in-house",
      "The result: double the daily bread from the same floor area",
    ],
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
    challenge:
      "<p>A bare industrial shell in North Nazimabad, with no services, had to become a cloud kitchen serving several delivery brands, and it had to open fast.</p><p>Speed of service and a compact cloud kitchen layout mattered more than dining space, because every minute counts on delivery apps.</p>",
    solution:
      "<p>We kept it to one line from cook to pack: a cooking line, packing shelves right beside the pass, and an exhaust hood sized for the real cooking load.</p><ul><li>Single gas cooking line and fryers</li><li>Exhaust hood and make-up air sized to the load</li><li>Packing and dispatch shelves beside the pass</li><li>Gas, power and drainage fitted from scratch</li></ul>",
    results:
      "<p>The kitchen opened three weeks after the order and now runs four delivery brands from one line, with orders moving from the pan to the rider's bag in minutes.</p><p>Opening a cloud kitchen in Karachi or another city? Kitchen Engineering designs, fabricates and installs commercial kitchens across Pakistan, end to end.</p>",
    metrics: [
      { value: "3", label: "Weeks, order to open" },
      { value: "1", label: "Line, cook to pack" },
      { value: "4", label: "Delivery brands from one kitchen" },
    ],
    servicesProvided: ["Design", "Fabrication", "Installation"],
    projectDate: "2025-10-01",
    duration: "3 weeks",
    testimonialQuote:
      "From empty shell to taking orders in three weeks, and the layout suits delivery perfectly.",
    testimonialAuthor: "Sample founder",
    testimonialRole: "Founder",
    featured: false,
    headings: [
      "The challenge: a bare industrial shell to become a delivery kitchen",
      "Our solution: one cooking line from cook to pack",
      "The result: from pan to the rider's bag in minutes",
    ],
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
