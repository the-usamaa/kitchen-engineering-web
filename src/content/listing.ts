// Copy shared by the catalogue, category and search pages. Catalogue heading, intro and SEO
// description come from Settings → Listing pages; category text from each category.

export const listingCopy = {
  catalogue: {
    label: "Catalogue",
    fallbackHeading: "Commercial kitchen equipment",
    fallbackIntro:
      "Machines for cafés, restaurants, bakeries and hotels, shipped from Karachi to any city in Pakistan.",
  },
  category: {
    label: "Category",
    back: "All equipment",
    others: "Explore other categories",
    inside: "Inside",
  },
  search: {
    label: "Search",
    heading: "Find equipment",
    description: "Search Kitchen Engineering's commercial kitchen equipment.",
    placeholder: "Search machines, e.g. espresso, fryer, oven",
    submit: "Search",
    clear: "Clear search",
    popular: "Popular",
    popularTerms: ["Espresso", "Fryer", "Oven", "Waffle", "Display", "Juice"],
    browse: "Or browse by category",
    prompt: "Type a machine, a use or a category.",
    noResults: (q: string) => `No machines match “${q}”.`,
    noResultsHelp: "We may still have it. Ask on WhatsApp and we'll check stock or source it.",
    askWhatsApp: "Ask on WhatsApp",
    results: (n: number, q: string) => `${n} ${n === 1 ? "machine" : "machines"} for “${q}”`,
  },
  stats: { machines: "Machines", categories: "Categories" },
  rail: {
    shop: "Shop by category",
    all: "All equipment",
    viewAll: (n: number) => `View all ${n}`,
    less: "Show less",
    left: "Scroll categories left",
    right: "Scroll categories right",
    count: (n: number) => (n === 1 ? "1 machine" : n > 0 ? `${n} machines` : "Coming soon"),
  },
  bar: {
    region: "Filter and sort",
    sort: "Sort",
    clear: "Clear",
    category: "Filter by category",
    allCategories: "All categories",
    all: "All",
    count: (n: number) => (n === 1 ? "machine" : "machines"),
    sorts: {
      featured: "Featured first",
      "price-asc": "Price: low to high",
      "price-desc": "Price: high to low",
      az: "Name A–Z",
      category: "Category",
    },
  },
  card: { view: "View equipment", priceOnRequest: "Price on request", gas: "Gas · LPG" },
  empty: {
    heading: "We're adding machines here.",
    help: "Tell us what you need on WhatsApp and we'll source it for you.",
    whatsapp: "WhatsApp us",
    all: "All equipment",
    message: "Hi KE, I'm looking at your catalogue and need help finding equipment.",
  },
  kit: {
    label: "Full kitchen builds",
    heading: "Opening a café or restaurant? We'll build the whole kitchen.",
    points: [
      "Layout drawn to your space",
      "Steelwork made in our Karachi workshop",
      "Equipment installed, staff trained",
    ],
    cta: "Plan your kitchen",
    whatsapp: "WhatsApp us",
    message: "Hi KE, I'd like to plan a full kitchen build.",
  },
  pagination: { label: "Pages", prev: "Previous", next: "Next", page: (n: number) => `Page ${n}` },
} as const;

/** The kitchen-build card sits after this many machines, or after the last one when fewer. */
export const KIT_CARD_AFTER = 8;
