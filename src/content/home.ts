/** Homepage copy and placeholder catalogue content (static page: coded, not dashboard fields). */
export const homeCopy = {
  hero: {
    slides: [
      {
        eyebrow: "Something is heating up",
        line: "Same name. New identity.",
        mark: "New",
        sub: "Kitchen Engineering has a new look. Same people, same standards.",
        image: "/home/rebrand-2.jpg",
        alt: "The new Kitchen Engineering ke mark in glass and red light, a red cloth lifting away from it",
        cta: { label: "See the reveal", href: "/about" },
      },
      {
        eyebrow: "The catalogue",
        line: "Every machine. One supplier.",
        mark: "One",
        sub: "Ovens, coffee machines, grills, blenders and more, delivered across Pakistan.",
        image: "/home/hero-equipment.jpg",
        alt: "An exploded view of a commercial range showing every part",
        cta: { label: "Shop equipment", href: "/products" },
      },
      {
        eyebrow: "Kitchen builds",
        line: "Your whole kitchen. Built by us.",
        mark: "Built",
        sub: "We design, fabricate and install your kitchen, from the first drawing to handover.",
        image: "/home/hero-build-2.jpg",
        alt: "A welder fabricating a stainless steel counter in a commercial kitchen",
        cta: { label: "Build a kitchen", href: "/services/commercial-kitchen-setup" },
      },
    ],
  },
  clients: { label: "Trusted by" },
  // Figures from the About page of kitchenengineering.com.pk. 200+ = the live catalogue's
  // eight categories added up (203 products).
  stats: {
    label: "Why Kitchen Engineering",
    heading: "Equipped, built and serviced by one team.",
    items: [
      { value: 15, suffix: "+", label: "Projects delivered every month" },
      { value: 3, suffix: "", label: "Warehouses, grown from one" },
      { value: 200, suffix: "+", label: "Products across 8 categories" },
      { value: 24, suffix: "/7", label: "After-sales service" },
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
  services: {
    label: "Services",
    heading: "Everything a kitchen needs.",
    lede: "Kitchen Engineering supplies commercial kitchen equipment and builds the kitchen around it: design, stainless steel fabrication, ventilation, ducting, cold rooms, POS and 24/7 repair. One team in Karachi, delivering across Pakistan.",
    all: "All services",
    items: [
      {
        name: "Commercial kitchen setup",
        d: "Design, steel, equipment and installation from one quote.",
        href: "/services/commercial-kitchen-setup",
      },
      {
        name: "Cold rooms",
        d: "Imported walk-in cold rooms, sized to your space.",
        href: "/services/cold-rooms",
      },
      {
        name: "Design and layouts",
        d: "2D and 3D layouts with ventilation and equipment planned in.",
        href: "/services/commercial-kitchen-design",
      },
      {
        name: "Stainless steel fabrication",
        d: "Tables, racks, cabinets, sinks and hoods made to your layout.",
        href: "/services/stainless-steel-fabrication",
      },
      {
        name: "Hoods and ventilation",
        d: "Exhaust hoods, fans and filters, tested before handover.",
        href: "/services/kitchen-exhaust-hood",
      },
      {
        name: "Kitchen ducting",
        d: "Sealed GI ducting with dampers, measured to your hood.",
        href: "/services/kitchen-ducting",
      },
      {
        name: "Maintenance and repair",
        d: "24/7 repairs, maintenance contracts and hood cleaning.",
        href: "/services/commercial-kitchen-maintenance",
      },
      {
        name: "POS systems",
        d: "Terminals, printers, cash drawers and software.",
        href: "/services/restaurant-pos-system",
      },
    ],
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
    body: "We measure the space, draw the layout, make the stainless steel work and fit everything. After handover, we stay on call.",
    steps: [
      { t: "Measure", d: "We visit and measure your space." },
      { t: "Design", d: "A layout drawn to scale, ready for you to approve." },
      { t: "Fabricate", d: "Stainless steel made to your layout." },
      { t: "Install", d: "Every machine fitted, connected and tested." },
      { t: "Service", d: "We stay on call after handover." },
    ],
    play: "Play film",
    pause: "Pause film",
    cta: "Plan your kitchen",
    imageAlt: "A welder joining a stainless steel counter in the workshop",
  },
  process: { src: "/home/process.mp4", poster: "/_w/home/process-poster-1600.webp" },
  projects: { label: "Projects", heading: "Recent kitchens.", all: "All projects" },
  start: {
    label: "Start here",
    heading: "What are you setting up?",
    body: "Pick one. We'll open WhatsApp with your message ready.",
    call: "Or call",
  },
  nav: [
    { label: "Catalogue", href: "/products" },
    { label: "Services", href: "/services" },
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
          { label: "Services", href: "/services" },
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

/** Client logos from the company catalogue (public/brand/clients). */
export const clientLogos = [
  ["Mövenpick Hotel Karachi", "movenpick-logo.webp"],
  ["Rahat", "rahat.webp"],
  ["Meezan Bank", "meezan-bank.png"],
  ["Costa Coffee", "costa-coffee.png"],
  ["Third Culture Coffee", "third-culture-coffee.webp"],
  ["Mashreq", "mashreq-logo.webp"],
  ["Des Pardes", "des-pardes.webp"],
  ["Engro", "engro.png"],
  ["The Dessert Bakeshop", "dessert-bakeshop.webp"],
  ["The Modern Hospital", "tmh.png"],
  ["Burning Brownie", "burning-brownie-badge.webp"],
  ["Avari Towers", "avari-towers-logo.webp"],
  ["Hafiz Multani Sohan Halwa", "hafiz-multani.webp"],
  ["Okra Test Kitchen", "okra-test-kitchen.png"],
  ["Ella's", "ellas.webp"],
  ["Mondo Coffee Bar", "mondo.png"],
  ["Cyrus", "cyrus.webp"],
  ["Bob Burger", "bob-burger.png"],
  ["Ora", "ora.webp"],
  ["Cult", "cult.png"],
  ["La'atto Vita", "laatto-vita.webp"],
  ["Speakeasy", "speakeasy.png"],
  ["blanq", "blanq.png"],
  ["Rehmat-e-Shereen", "rehmat-e-shereen.png"],
].map(([name, file]) => ({ name, src: `/brand/clients/${file}` }));
