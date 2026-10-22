import type { Availability, PriceDisplay } from "@/config/constants";
import type { Specification } from "@/lib/validation/catalogue";

export type SeedCategory = { slug: string; name: string; description: string };

export type SeedProduct = {
  slug: string;
  title: string;
  category: string;
  extraCategories?: string[];
  sku: string;
  shortDescription: string;
  description: string;
  features: string[];
  specifications: Specification[];
  priceDisplay: PriceDisplay;
  priceMin?: number;
  priceMax?: number;
  availability: Availability;
  featured?: boolean;
};

export const seedCategories: SeedCategory[] = [
  {
    slug: "coffee-machines",
    name: "Coffee Machines",
    description:
      "Espresso machines, grinders and bean-to-cup systems for cafés, hotels and offices.",
  },
  {
    slug: "waffle-donut-machines",
    name: "Waffle & Donut Machines",
    description: "Waffle bakers, waffle-on-a-stick makers and automatic donut fryers.",
  },
  {
    slug: "deck-ovens",
    name: "Deck Ovens",
    description: "Gas and electric deck ovens for bakeries, pizzerias and central kitchens.",
  },
  {
    slug: "toasters",
    name: "Toasters",
    description: "Conveyor and pop-up toasters for breakfast service and high-volume buffets.",
  },
  {
    slug: "panini-grills",
    name: "Panini Grills",
    description: "Single and double contact grills with ribbed or flat cast-iron plates.",
  },
  {
    slug: "blenders",
    name: "Blenders",
    description: "High-performance bar and kitchen blenders for smoothies, shakes and sauces.",
  },
  {
    slug: "slush-machines",
    name: "Slush Machines",
    description: "Granita and slush dispensers in one, two and three-bowl configurations.",
  },
];

const spec = (label: string, value: string, unit?: string, group = "Technical"): Specification => ({
  group,
  label,
  value,
  unit,
});

export const seedProducts: SeedProduct[] = [
  {
    slug: "two-group-espresso-machine",
    title: "Two-Group Commercial Espresso Machine",
    category: "coffee-machines",
    sku: "KE-CM-2G-01",
    shortDescription:
      "Volumetric two-group espresso machine with an 11-litre boiler for busy cafés.",
    description:
      "<p>Built for cafés serving 200+ cups a day. Independent group temperature control keeps shots consistent through the morning rush, and the large steam boiler handles two milk jugs at once.</p>",
    features: [
      "Volumetric dosing with 4 programmable doses per group",
      "Two steam wands and one hot-water outlet",
      "Cup warmer tray",
    ],
    specifications: [
      spec("Groups", "2"),
      spec("Boiler capacity", "11", "L"),
      spec("Power", "3.5", "kW"),
      spec("Voltage", "220–240", "V"),
      spec("Dimensions (W×D×H)", "760×560×530", "mm"),
    ],
    priceDisplay: "range",
    priceMin: 850_000,
    priceMax: 1_400_000,
    availability: "in_stock",
    featured: true,
  },
  {
    slug: "commercial-coffee-grinder",
    title: "On-Demand Commercial Coffee Grinder",
    category: "coffee-machines",
    sku: "KE-CM-GR-01",
    shortDescription: "64 mm flat-burr grinder with timed dosing straight into the portafilter.",
    description:
      "<p>Grinds fresh for every shot with stepless adjustment and a 1.2 kg bean hopper.</p>",
    features: ["64 mm flat burrs", "Stepless grind adjustment", "Single and double dose timers"],
    specifications: [
      spec("Burr size", "64", "mm"),
      spec("Hopper capacity", "1.2", "kg"),
      spec("Motor", "350", "W"),
    ],
    priceDisplay: "range",
    priceMin: 180_000,
    priceMax: 320_000,
    availability: "in_stock",
  },
  {
    slug: "bean-to-cup-coffee-machine",
    title: "Bean-to-Cup Automatic Coffee Machine",
    category: "coffee-machines",
    sku: "KE-CM-B2C-01",
    shortDescription:
      "Touchscreen bean-to-cup machine for offices, hotel breakfast and self-service.",
    description:
      "<p>Makes espresso, cappuccino and latte at the touch of a button, with automatic milk-system cleaning.</p>",
    features: ["Touchscreen menu", "Automatic milk frothing", "Built-in cleaning cycles"],
    specifications: [spec("Daily output", "150", "cups"), spec("Water tank", "4", "L")],
    priceDisplay: "on_request",
    availability: "on_order",
  },
  {
    slug: "double-belgian-waffle-maker",
    title: "Double Belgian Waffle Maker",
    category: "waffle-donut-machines",
    sku: "KE-WD-BW-02",
    shortDescription: "Twin cast-iron plates baking two thick Belgian waffles at once.",
    description:
      "<p>Thermostatic control from 50–300 °C with non-stick cast-iron plates for even browning.</p>",
    features: ["Two independent plates", "Non-stick cast iron", "Thermostat up to 300 °C"],
    specifications: [spec("Plates", "2"), spec("Power", "2.6", "kW")],
    priceDisplay: "range",
    priceMin: 65_000,
    priceMax: 110_000,
    availability: "in_stock",
    featured: true,
  },
  {
    slug: "automatic-donut-fryer",
    title: "Automatic Donut Fryer",
    category: "waffle-donut-machines",
    sku: "KE-WD-DF-01",
    shortDescription: "Dispenses, fries, flips and ejects up to 1,200 mini donuts per hour.",
    description:
      "<p>A continuous fryer for kiosks and bakeries that want consistent donuts without a dedicated fry cook.</p>",
    features: ["Adjustable donut size", "Automatic flip and eject", "Stainless-steel body"],
    specifications: [spec("Output", "1,200", "pcs/hour"), spec("Oil capacity", "12", "L")],
    priceDisplay: "range",
    priceMin: 220_000,
    priceMax: 380_000,
    availability: "on_order",
  },
  {
    slug: "waffle-on-a-stick-maker",
    title: "Waffle-on-a-Stick Maker",
    category: "waffle-donut-machines",
    sku: "KE-WD-WS-01",
    shortDescription: "Makes four waffle sticks per cycle for dessert kiosks.",
    description: "<p>Compact countertop unit for grab-and-go desserts.</p>",
    features: ["4 sticks per cycle", "Rotating plates"],
    specifications: [spec("Sticks per cycle", "4"), spec("Power", "1.5", "kW")],
    priceDisplay: "range",
    priceMin: 45_000,
    priceMax: 75_000,
    availability: "in_stock",
  },
  {
    slug: "two-deck-four-tray-gas-oven",
    title: "Two-Deck Four-Tray Gas Deck Oven",
    category: "deck-ovens",
    sku: "KE-DO-2D4T-G",
    shortDescription: "Stone-floor gas deck oven for bread, pastries and pizza.",
    description:
      "<p>Independent top and bottom heat per deck, steam injection and stone baking floors for artisan bread.</p>",
    features: ["Steam injection", "Stone baking floor", "Independent deck controls"],
    specifications: [
      spec("Decks", "2"),
      spec("Trays per deck", "2"),
      spec("Tray size", "400×600", "mm"),
      spec("Max temperature", "400", "°C"),
      spec("Fuel", "Natural gas / LPG"),
    ],
    priceDisplay: "range",
    priceMin: 450_000,
    priceMax: 750_000,
    availability: "on_order",
    featured: true,
  },
  {
    slug: "electric-pizza-deck-oven",
    title: "Electric Single-Deck Pizza Oven",
    category: "deck-ovens",
    sku: "KE-DO-1D-E",
    shortDescription: "Bakes four 12-inch pizzas at a time on a refractory stone deck.",
    description: "<p>Ideal for pizzerias and cafés adding pizza to the menu.</p>",
    features: ["Refractory stone deck", "Viewing window", "Mechanical timer"],
    specifications: [spec("Capacity", "4 × 12-inch"), spec("Power", "6", "kW")],
    priceDisplay: "range",
    priceMin: 180_000,
    priceMax: 320_000,
    availability: "in_stock",
  },
  {
    slug: "three-deck-six-tray-electric-oven",
    title: "Three-Deck Six-Tray Electric Deck Oven",
    category: "deck-ovens",
    sku: "KE-DO-3D6T-E",
    shortDescription: "Production-scale deck oven for commercial bakeries.",
    description: "<p>Three independently controlled decks with digital controls and steam.</p>",
    features: ["Digital controls", "Steam on every deck"],
    specifications: [spec("Decks", "3"), spec("Trays per deck", "2"), spec("Power", "21", "kW")],
    priceDisplay: "on_request",
    availability: "on_order",
  },
  {
    slug: "conveyor-toaster",
    title: "Conveyor Toaster",
    category: "toasters",
    sku: "KE-TO-CV-01",
    shortDescription: "Up to 500 slices an hour for hotel breakfasts and buffets.",
    description: "<p>Adjustable belt speed and independent top and bottom elements.</p>",
    features: ["Variable belt speed", "Front or rear discharge"],
    specifications: [spec("Output", "500", "slices/hour"), spec("Power", "2.7", "kW")],
    priceDisplay: "range",
    priceMin: 160_000,
    priceMax: 290_000,
    availability: "in_stock",
  },
  {
    slug: "four-slot-commercial-toaster",
    title: "Four-Slot Commercial Pop-Up Toaster",
    category: "toasters",
    sku: "KE-TO-4S-01",
    shortDescription: "Heavy-duty stainless-steel pop-up toaster for cafés.",
    description: "<p>Wide slots for thick-cut bread and bagels.</p>",
    features: ["Wide slots", "Removable crumb tray"],
    specifications: [spec("Slots", "4"), spec("Power", "2.2", "kW")],
    priceDisplay: "range",
    priceMin: 28_000,
    priceMax: 48_000,
    availability: "in_stock",
  },
  {
    slug: "double-panini-grill",
    title: "Double Panini Contact Grill",
    category: "panini-grills",
    extraCategories: ["toasters"],
    sku: "KE-PG-2-01",
    shortDescription: "Two cast-iron ribbed grills for sandwiches, paninis and wraps.",
    description: "<p>Self-balancing top plates press evenly on any sandwich thickness.</p>",
    features: ["Ribbed cast-iron plates", "Self-balancing top plates", "Two thermostats"],
    specifications: [spec("Plates", "2 × ribbed"), spec("Power", "3.6", "kW")],
    priceDisplay: "range",
    priceMin: 70_000,
    priceMax: 120_000,
    availability: "in_stock",
    featured: true,
  },
  {
    slug: "single-panini-grill",
    title: "Single Panini Contact Grill",
    category: "panini-grills",
    sku: "KE-PG-1-01",
    shortDescription: "Compact contact grill for cafés with limited counter space.",
    description: "<p>Ribbed top, flat bottom plate for paninis and grilled vegetables.</p>",
    features: ["Ribbed top / flat bottom", "Grease drawer"],
    specifications: [spec("Power", "1.8", "kW")],
    priceDisplay: "range",
    priceMin: 38_000,
    priceMax: 65_000,
    availability: "in_stock",
  },
  {
    slug: "high-performance-commercial-blender",
    title: "High-Performance Commercial Blender (2 L)",
    category: "blenders",
    sku: "KE-BL-HP-2L",
    shortDescription: "3 HP blender with sound enclosure for smoothie bars.",
    description: "<p>Programmable cycles and a sound enclosure for front-of-house use.</p>",
    features: ["Sound enclosure", "6 programmable cycles", "BPA-free 2 L jar"],
    specifications: [spec("Motor", "3", "HP"), spec("Jar", "2", "L")],
    priceDisplay: "range",
    priceMin: 85_000,
    priceMax: 160_000,
    availability: "in_stock",
  },
  {
    slug: "bar-blender",
    title: "Bar Blender (1.5 L)",
    category: "blenders",
    sku: "KE-BL-BAR-15",
    shortDescription: "Two-speed bar blender for shakes and frozen drinks.",
    description: "<p>A reliable workhorse for cafés and juice counters.</p>",
    features: ["Two speeds plus pulse", "Polycarbonate jar"],
    specifications: [spec("Motor", "1", "HP"), spec("Jar", "1.5", "L")],
    priceDisplay: "range",
    priceMin: 35_000,
    priceMax: 60_000,
    availability: "in_stock",
  },
  {
    slug: "three-bowl-slush-machine",
    title: "Three-Bowl Slush Machine (3 × 12 L)",
    category: "slush-machines",
    sku: "KE-SL-3B-12",
    shortDescription: "Serve three flavours of slush or granita from one counter unit.",
    description:
      "<p>Independent bowl controls let you run slush, granita or chilled drinks side by side.</p>",
    features: ["Independent bowl controls", "Night-mode cooling", "LED-lit lids"],
    specifications: [spec("Bowls", "3"), spec("Capacity per bowl", "12", "L")],
    priceDisplay: "range",
    priceMin: 380_000,
    priceMax: 550_000,
    availability: "on_order",
    featured: true,
  },
  {
    slug: "two-bowl-slush-machine",
    title: "Two-Bowl Slush Machine (2 × 12 L)",
    category: "slush-machines",
    sku: "KE-SL-2B-12",
    shortDescription: "Two-flavour slush dispenser for cinemas, cafés and kiosks.",
    description:
      "<p>Compact footprint with the same compressor quality as the three-bowl model.</p>",
    features: ["Two flavours", "Removable drip tray"],
    specifications: [spec("Bowls", "2"), spec("Capacity per bowl", "12", "L")],
    priceDisplay: "on_request",
    availability: "in_stock",
  },
];
