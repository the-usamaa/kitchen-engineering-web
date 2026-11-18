/** Homepage copy and placeholder catalogue content (static page: coded, not dashboard fields). */
export const homeCopy = {
  hero: {
    shop: "Shop equipment",
    build: "Build a kitchen",
    slides: [
      {
        line: "From one machine to the whole kitchen.",
        image: "/home/hero-1.jpg",
        alt: "A chef plating food in a professional kitchen",
      },
      {
        line: "Commercial kitchen equipment, delivered across Pakistan.",
        image: "/home/hero-2.jpg",
        alt: "An espresso machine, oven, blender, panini grill and waffle makers on a steel counter",
      },
      {
        line: "We design, fabricate and install your whole kitchen.",
        image: "/home/hero-3.jpg",
        alt: "A welder fabricating a stainless steel counter in the workshop",
      },
    ],
  },
  clients: { label: "Trusted by" },
  // SAMPLE figures: replace with the client's real numbers before launch.
  stats: {
    label: "In numbers",
    heading: "Years of building kitchens.",
    items: [
      { value: 15, suffix: "+", label: "Years of experience" },
      { value: 500, suffix: "+", label: "Kitchens built" },
      { value: 120, suffix: "+", label: "Brands we supply" },
      { value: 30, suffix: "+", label: "Cities served" },
    ],
  },
  industries: {
    label: "Industries",
    heading: "Kitchens for every kind of service.",
    all: "See our projects",
    items: [
      {
        name: "Restaurants",
        industry: "Restaurant",
        d: "Hot lines and prep built around your menu.",
      },
      {
        name: "Cafés and coffee bars",
        industry: "Café",
        d: "Espresso, pastry and counters at working height.",
      },
      {
        name: "Hotels and banquets",
        industry: "Hotel",
        d: "Combi ovens and brigade layouts for large covers.",
      },
      { name: "Bakeries", industry: "Bakery", d: "Ovens, proofers and work tables made to fit." },
      {
        name: "Cloud kitchens",
        industry: "Cloud kitchen",
        d: "Compact lines laid out for delivery speed.",
      },
      {
        name: "Corporate and institutions",
        industry: "Corporate",
        d: "Cafeterias and canteens that serve fast.",
      },
    ],
  },
  reels: {
    label: "Client stories",
    heading: "In their words.",
    play: "Play video",
    pause: "Pause video",
  },
  categories: {
    label: "Equipment",
    heading: "Shop by category.",
    all: "View all equipment",
    allMeta: "Full catalogue",
  },
  featured: {
    label: "Featured",
    heading: "Featured equipment.",
    viewAll: "View all",
    view: "View equipment",
    priceOnRequest: "Price on request",
  },
  kitchens: {
    label: "Commercial kitchens",
    heading: "Need the whole kitchen?",
    body: "We measure the space, draw the layout, make the steelwork in our Karachi workshop and fit everything. After handover, we stay on call.",
    steps: [
      { t: "Measure", d: "We visit and measure your space." },
      { t: "Design", d: "A layout drawn to scale, ready for you to approve." },
      { t: "Fabricate", d: "Steelwork made in our Karachi workshop." },
      { t: "Install", d: "Every machine fitted, connected and tested." },
      { t: "Service", d: "We stay on call after handover." },
    ],
    play: "Play film",
    pause: "Pause film",
    cta: "Plan your kitchen",
    imageAlt: "A welder joining a stainless steel counter in the workshop",
  },
  projects: { label: "Projects", heading: "Recent kitchens.", all: "All projects" },
  start: {
    label: "Start here",
    heading: "What are you setting up?",
    body: "Pick one. We'll open WhatsApp with your message ready.",
    call: "Or call",
  },
  nav: [
    { label: "Catalogue", href: "/products" },
    { label: "Kitchen Setup", href: "/commercial-kitchen-setup" },
    { label: "Projects", href: "/case-studies" },
    { label: "Contact", href: "/contact" },
  ],
  headerCta: { label: "Get a quote", href: "/contact" },
  footer: {
    tagline: ["Kitchen ", "builders", ", for kitchen people."],
    groups: [
      {
        heading: "Equipment",
        items: [
          { label: "Full catalogue", href: "/products" },
          { label: "Coffee machines", href: "/products" },
          { label: "Ovens and proofers", href: "/products" },
          { label: "Blenders", href: "/products" },
        ],
      },
      {
        heading: "Company",
        items: [
          { label: "Kitchen Setup", href: "/commercial-kitchen-setup" },
          { label: "Projects", href: "/case-studies" },
          { label: "About", href: "/about" },
          { label: "FAQs", href: "/faqs" },
        ],
      },
    ],
  },
} as const;

export type PlaceholderCategory = { name: string; href: string; image: string };
export type PlaceholderProduct = {
  title: string;
  href: string;
  image: string;
  hover: string;
  price: string | null;
};
export type PlaceholderProject = { title: string; href: string; image: string; meta: string };

/** Shown only when the catalogue has nothing published yet; matches the approved prototype. */
export const placeholderCategories: PlaceholderCategory[] = [
  { name: "Coffee machines", image: "/home/categories/coffee.jpg" },
  { name: "Ovens and proofers", image: "/home/categories/ovens.jpg" },
  { name: "Grills and shawarma", image: "/home/categories/grills.jpg" },
  { name: "Blenders", image: "/home/categories/blenders.jpg" },
  { name: "Bakery mixers", image: "/home/categories/mixers.jpg" },
  { name: "Water boilers", image: "/home/categories/boilers.jpg" },
].map((c) => ({ ...c, href: "/products" }));

export const placeholderProducts: PlaceholderProduct[] = [
  ["Two-group espresso machine", "espresso", "PKR 485,000 – 640,000"],
  ["Bean-to-cup coffee machine", "bean-to-cup", null],
  ["Three-deck gas oven", "deck-oven", "PKR 310,000 – 365,000"],
  ["Sixteen-tray proofer", "proofer", "PKR 145,000 – 170,000"],
  ["High-speed blender", "blender", "PKR 92,000 – 118,000"],
  ["20 L planetary mixer", "mixer", "PKR 128,000 – 150,000"],
  ["Shawarma broiler", "shawarma", null],
  ["30 L water boiler", "boiler", "PKR 38,000 – 46,000"],
].map(([title, f, price]) => ({
  title: title as string,
  href: "/products",
  image: `/home/products/${f}.jpg`,
  hover: `/home/products/${f}-in-use.jpg`,
  price: price as string | null,
}));

export const placeholderProjects: PlaceholderProject[] = [
  { title: "Hot kitchen for a busy dinner service", meta: "Restaurant · Karachi" },
  { title: "Banquet kitchen and cold rooms", meta: "Hotel · Lahore" },
  { title: "Coffee bar and pastry counter", meta: "Café · Karachi" },
  { title: "Four brands from one cloud kitchen", meta: "Cloud kitchen · Karachi" },
].map((p, i) => ({ ...p, href: "/case-studies", image: `/home/projects/p${i + 1}.jpg` }));

/** SAMPLE testimonials. Add `video` (vertical mp4 under /public/home/reels) when real clips arrive. */
export const placeholderReels: {
  quote: string;
  who: string;
  role: string;
  poster: string;
  video?: string;
}[] = [
  {
    quote: "They drew it, built it and had us cooking in nine weeks.",
    who: "Sample client",
    role: "Restaurant owner · Karachi",
    poster: "/home/projects/p1.jpg",
  },
  {
    quote: "The coffee line fits one barista and keeps pace at rush.",
    who: "Sample client",
    role: "Café owner · Karachi",
    poster: "/home/projects/p3.jpg",
  },
  {
    quote: "Our banquet kitchen finally works the way the brigade moves.",
    who: "Sample client",
    role: "Hotel executive chef · Lahore",
    poster: "/home/projects/p2.jpg",
  },
  {
    quote: "One partner for equipment, steelwork and service.",
    who: "Sample client",
    role: "Cloud kitchen founder · Karachi",
    poster: "/home/projects/p4.jpg",
  },
];

/** Client logos from the company catalogue (public/brand/clients). */
export const clientLogos = [
  ["Mövenpick Hotel Karachi", "movenpick"],
  ["Meezan Bank", "meezan-bank"],
  ["Costa Coffee", "costa-coffee"],
  ["Mashreq", "mashreq"],
  ["Engro", "engro"],
  ["The Modern Hospital", "tmh"],
  ["Avari Towers", "avari-towers"],
  ["Okra Test Kitchen", "okra-test-kitchen"],
  ["Mondo Coffee Bar", "mondo"],
  ["Bob Burger", "bob-burger"],
  ["Cult", "cult"],
  ["Speakeasy", "speakeasy"],
  ["blanq", "blanq"],
  ["Rehmat-e-Shereen", "rehmat-e-shereen"],
].map(([name, file]) => ({ name, src: `/brand/clients/${file}.png` }));
