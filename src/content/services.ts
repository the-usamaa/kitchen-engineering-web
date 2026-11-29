import type { CodedPageKey } from "@/config/constants";
import { PAGE_IMAGES } from "./pages";

type Parts = readonly [string, string, string];
type Faq = { question: string; answer: string };

/**
 * Service pages (docs/superpowers/specs/2026-11-22-service-pages-seo-plan.md). Every fact
 * about KE comes from the live site; anything unconfirmed stays out and is tracked in
 * _reference/prototypes/pages/UNCONFIRMED.md. General know-how (how a hood is sized, why
 * GI is used for ducts) is written as industry background, never as a KE claim.
 */
export const SERVICE_KEYS = [
  "coldroom",
  "design",
  "fabrication",
  "ventilation",
  "ducting",
  "maintenance",
  "pos",
] as const;
export type ServiceKey = (typeof SERVICE_KEYS)[number];

export type ServiceDef = {
  key: ServiceKey;
  pageKey: CodedPageKey;
  /** Short name for cards, nav and breadcrumbs. */
  name: string;
  /** Wording for "your … job" in the quote form, when the lowercased name reads badly. */
  quoteName?: string;
  /** One line for the card on /services and the related-services row. */
  card: string;
  img: string;
  alt: string;
  h1: Parts;
  lede: string;
  intro: { label: string; heading: string; paragraphs: string[] };
  steps: { label: string; heading: string; lede: string; items: { title: string; text: string }[] };
  list: { label: string; heading: string; lede: string; items: string[] };
  /** Optional proof line, e.g. projects this service has been used on. */
  proof?: { label: string; heading: string; text: string; clients: string[] };
  faq: { heading: string; items: Faq[] };
  related: (ServiceKey | "setup")[];
  cta: { heading: string; lede: string; whatsapp: string };
  schema: { name: string; serviceType: string };
  seo: {
    title: string;
    seoTitle: string;
    slug: string;
    description: string;
    focusKeyword: string;
    secondaryKeywords: string;
  };
};

export const CLIENTS = [
  "Coffee Works",
  "Café Hawai",
  "Café Praha",
  "Mings Restaurant",
  "Al Adeeb",
  "Olive Tree",
  "ASF Foundation",
] as const;

export const servicesCopy = {
  hero: {
    h1: ["Every part of your ", "kitchen", ". One team."] as Parts,
    lede: "Cold rooms, design, steelwork, hoods, ducting, POS, setup and repair for restaurants, cafés, hotels, schools and hospitals. Hire us for one service or all of them.",
    alt: "A clean commercial kitchen with a stainless steel exhaust hood and work tables",
    img: PAGE_IMAGES.servicesHero,
  },
  intro: {
    label: "What we do",
    heading: "One crew, start to finish.",
    paragraphs: [
      "A kitchen has a lot of suppliers. Someone draws the layout, someone builds the steel, someone fits the hood, someone fixes the oven when it breaks. When those are separate companies, problems appear in the gaps between them.",
      "Our services cover those steps with one team and one quote. We design the kitchen, fabricate the stainless steel, fit the ventilation and look after it once you are open. Kitchen Engineering delivers over 15 projects a month, with after-sales support running 24/7.",
    ],
  },
  grid: {
    label: "Our services",
    heading: "Pick what you need.",
    lede: "Each service stands alone. Together they make a complete kitchen.",
    setupCard: "Design, steel, equipment and installation from one quote.",
  },
  trust: {
    label: "Why owners pick us",
    heading: "Proof you can check.",
    facts: [
      { value: "15+", label: "projects a month" },
      { value: "3", label: "warehouses" },
      { value: "24/7", label: "after-sales support" },
    ],
    note: "Certified by Interface and verified by the Pakistan Engineering Council.",
    clientsLabel: "Kitchens we have worked on",
  },
  faq: {
    label: "Before you ask",
    heading: "Questions about our services.",
    items: [
      {
        question: "Do I have to hire you for the whole kitchen?",
        answer:
          "No. You can hire us for one service, such as a hood and ducting or a maintenance contract, or for the whole build.",
      },
      {
        question: "Who do you build kitchens for?",
        answer:
          "Restaurants, cafés, catering kitchens, hotels, schools and hospitals. No kitchen is too small to ask about.",
      },
      {
        question: "Do you work outside Karachi?",
        answer:
          "Our office is in DHA, Karachi, and we serve businesses across Pakistan. Message us with your city and we will tell you how we would handle it.",
      },
      {
        question: "What happens after the kitchen is built?",
        answer:
          "Our after-sales support runs 24/7. We also offer preventive maintenance contracts and same-day repairs.",
      },
    ] as Faq[],
  },
  cta: {
    label: "Next step",
    heading: "Tell us what you need.",
    lede: "Message us. A real person answers, and tells you what it takes.",
    whatsapp: "Hi KE, I'm looking at your services and I'd like to talk about my kitchen.",
    img: PAGE_IMAGES.aboutHero,
  },
  seo: {
    title: "Services",
    seoTitle: "Commercial Kitchen Services in Pakistan | KE",
    slug: "services",
    description:
      "Kitchen design, stainless steel fabrication, exhaust hoods, ducting, setup and 24/7 maintenance for commercial kitchens across Pakistan. One team.",
    focusKeyword: "commercial kitchen",
    secondaryKeywords:
      "commercial kitchen setup, commercial kitchen design, stainless steel fabrication, kitchen exhaust hood, kitchen ducting, commercial kitchen maintenance",
  },
} as const;

/**
 * 4:3 crops of each service's photo, framed on the subject (the page heroes leave the left third
 * empty for text, so they crop badly in cards). Used by the related-service cards and the About
 * page list. The setup and design crops are graded to the silver and red mood of the rest.
 */
export const SERVICE_CARD_IMG: Record<ServiceKey | "setup", string> = {
  setup: "/site/cards/setup-v2.jpg",
  design: "/site/cards/design-v2.jpg",
  coldroom: "/site/cards/cold-rooms.jpg",
  pos: "/site/cards/pos.jpg",
  fabrication: "/site/cards/fabrication.jpg",
  ventilation: "/site/cards/ventilation.jpg",
  ducting: "/site/cards/ducting.jpg",
  maintenance: "/site/cards/maintenance.jpg",
};

/** Two portrait pictures per service page: one beside the intro, one beside the list. */
export const SERVICE_VISUALS: Record<
  ServiceKey,
  { intro: { src: string; alt: string }; detail: { src: string; alt: string } }
> = {
  coldroom: {
    intro: {
      src: "/site/service-cold-rooms-intro.jpg",
      alt: "A technician fitting an insulated cold room panel below a cooling unit",
    },
    detail: {
      src: "/site/service-cold-rooms-detail.jpg",
      alt: "Shelves of vegetables and covered trays inside a walk-in cold room",
    },
  },
  pos: {
    intro: {
      src: "/site/service-pos-intro.jpg",
      alt: "A waiter taking a payment on a touchscreen POS terminal at a restaurant counter",
    },
    detail: {
      src: "/site/service-pos-detail.jpg",
      alt: "A chef reading orders from a kitchen display screen above the pass",
    },
  },
  design: {
    intro: {
      src: "/site/service-design-intro.jpg",
      alt: "A hand marking equipment positions on a commercial kitchen floor plan",
    },
    detail: {
      src: "/site/service-design-detail.jpg",
      alt: "A 3D render of a commercial kitchen layout on a tablet beside printed drawings",
    },
  },
  fabrication: {
    intro: {
      src: "/site/service-fabrication-intro.jpg",
      alt: "A fabricator welding a seam on a stainless steel work table",
    },
    detail: {
      src: "/site/service-fabrication-detail.jpg",
      alt: "Finished stainless steel tables, shelves and sinks lined up in the workshop",
    },
  },
  ventilation: {
    intro: {
      src: "/site/service-ventilation-intro.jpg",
      alt: "An installer fitting a stainless steel exhaust hood above a cooking line",
    },
    detail: {
      src: "/site/service-ventilation-detail.jpg",
      alt: "A stainless steel canopy hood with baffle filters over a commercial range",
    },
  },
  ducting: {
    intro: {
      src: "/site/service-ducting-intro.jpg",
      alt: "Galvanised iron ducting being measured and fitted above a kitchen ceiling",
    },
    detail: {
      src: "/site/service-ducting-detail.jpg",
      alt: "A sealed galvanised duct run with a damper rising to the roof",
    },
  },
  maintenance: {
    intro: {
      src: "/site/service-maintenance-intro.jpg",
      alt: "A technician servicing the burners of a commercial range",
    },
    detail: {
      src: "/site/service-maintenance-detail.jpg",
      alt: "A technician cleaning a kitchen exhaust hood filter with a checklist at hand",
    },
  },
};

export const SERVICES: Record<ServiceKey, ServiceDef> = {
  coldroom: {
    key: "coldroom",
    pageKey: "service-cold-rooms",
    name: "Cold rooms",
    quoteName: "cold room",
    card: "Imported walk-in cold rooms, sized to your space.",
    img: PAGE_IMAGES.serviceColdRooms,
    alt: "A chef carrying a crate of vegetables out of a walk-in cold room",
    h1: ["Walk-in ", "cold rooms", " sized to your space."],
    lede: "Imported commercial cold rooms and walk-in coolers with PU insulated panels, 2 to 20 tons by model, for kitchens, hotels and stores across Pakistan.",
    intro: {
      label: "What we do",
      heading: "Cold storage you can walk into.",
      paragraphs: [
        "A cold room is an insulated room with its own cooling unit. It holds far more stock than a row of fridges, and your team can walk in, see everything and take what they need.",
        "We supply imported commercial cold rooms and walk-in coolers. Panels are stainless or galvanised steel with PU (polyurethane) insulation, and dimensions are made to your model and space.",
        "They suit restaurants, hotels, catering kitchens, supermarkets and wholesale stores. Tell us what you store and how much, and we will tell you what size makes sense.",
      ],
    },
    steps: {
      label: "How it works",
      heading: "Four things to settle.",
      lede: "Have these ready and your quote is quicker and closer.",
      items: [
        { title: "What you store", text: "Vegetables, dairy, meat or drinks, and how much." },
        { title: "Space", text: "Floor area, ceiling height and the way in." },
        { title: "Power", text: "Your supply. Cold rooms here run on 380 to 415V, 50Hz." },
        { title: "Quote", text: "We match a model and size to your answers and price it." },
      ],
    },
    list: {
      label: "Specifications",
      heading: "What is in the room.",
      lede: "Exact figures depend on the model and size you choose.",
      items: [
        "Capacity from 2 to 20 tons",
        "PU insulated stainless or galvanised steel panels",
        "High-efficiency compressor",
        "Temperature control",
        "Anti-condensation panels",
        "LED lighting",
        "2 to 10 kW, 380 to 415V, 50Hz",
        "Custom dimensions",
      ],
    },
    faq: {
      heading: "Questions about cold rooms.",
      items: [
        {
          question: "What sizes do cold rooms come in?",
          answer:
            "Capacity runs from 2 to 20 tons depending on the model, and dimensions are made to your space.",
        },
        {
          question: "What power does a cold room need?",
          answer:
            "Between 2 and 10 kW on 380 to 415V, 50Hz, depending on the model. Check your supply before you order.",
        },
        {
          question: "What is the difference between a cold room and a freezer room?",
          answer:
            "A cold room, or walk-in chiller, keeps food cold but above freezing. A freezer room holds it frozen. Tell us what you store and we will say what we can supply.",
        },
        {
          question: "How much does a cold room cost in Pakistan?",
          answer:
            "The price depends on size, model and your site, so we quote each one. Send us your space and what you store.",
        },
        {
          question: "Do you supply outside Karachi?",
          answer: "Yes. We deliver equipment and provide our services all over Pakistan.",
        },
      ],
    },
    related: ["setup", "design", "fabrication"],
    cta: {
      heading: "Size your cold room.",
      lede: "Send us your space and what you need to keep cold.",
      whatsapp: "Hi KE, I need a cold room. Can we talk?",
    },
    schema: {
      name: "Commercial cold rooms",
      serviceType: "Walk-in cold room supply for commercial kitchens and food businesses",
    },
    seo: {
      title: "Cold Rooms",
      seoTitle: "Cold Room & Walk-in Chiller in Pakistan | KE",
      slug: "cold-rooms",
      description:
        "Imported walk-in cold rooms with PU insulated panels, 2 to 20 tons by model, for restaurants, hotels and stores across Pakistan. Ask for a quote.",
      focusKeyword: "cold room",
      secondaryKeywords:
        "cold storage, cold store, freezer room, walk in cooler, walk in freezer, walk in chiller, chiller room, walk in cold room, cold room price in pakistan, cold room panel, commercial refrigeration",
    },
  },

  design: {
    key: "design",
    pageKey: "service-design",
    name: "Design and layouts",
    card: "2D and 3D layouts with ventilation and equipment planned in.",
    img: PAGE_IMAGES.serviceDesign,
    alt: "Two engineers reviewing a commercial kitchen floor plan with a scale ruler",
    h1: ["Kitchen layouts, in ", "2D and 3D", "."],
    lede: "Commercial kitchen layouts in 2D and 3D, with ventilation, ducting and equipment placement planned for your workflow. Approve it before we build.",
    intro: {
      label: "What we do",
      heading: "Plan it before it's built.",
      paragraphs: [
        "A layout decides how far your cooks walk, where the heat goes and whether the dish pit blocks the way out. We draw the commercial kitchen design in 2D and 3D before any steel is cut, so you see the room on paper while changes are still easy.",
        "We start by gathering your requirements. Then we place the equipment so chefs move less, and we plan ventilation, ducting and safety into the same drawing instead of adding them at the end. The layouts are ergonomic and follow global standards while meeting local requirements.",
        "This works for a restaurant kitchen design, a café counter or a hospital or school canteen. Small kitchens get the same attention as large ones.",
      ],
    },
    steps: {
      label: "How it works",
      heading: "From brief to build.",
      lede: "You approve the design before work starts.",
      items: [
        {
          title: "Consultation",
          text: "We gather your requirements: what you cook, how much, and the space you have.",
        },
        {
          title: "2D and 3D proposal",
          text: "You get the layout as a plan and as a 3D view of the finished room.",
        },
        {
          title: "Built-in services",
          text: "Ventilation, ducting and safety are drawn into the layout from the start.",
        },
        {
          title: "Workflow check",
          text: "Equipment sits where it saves your team steps, from prep to the pass.",
        },
        {
          title: "Your approval",
          text: "We revise until you are happy. Nothing is built before you sign off.",
        },
        {
          title: "Step-by-step build",
          text: "Once approved, we carry the design out in stages.",
        },
      ],
    },
    list: {
      label: "What the design covers",
      heading: "Everything on one drawing.",
      lede: "A single plan holds the pieces that usually end up on separate drawings.",
      items: [
        "Equipment placement for a smooth workflow",
        "Hood, exhaust and fresh air planning",
        "Ducting routes",
        "Safety planning",
        "Ergonomic work stations",
        "2D plans and 3D views",
      ],
    },
    faq: {
      heading: "Questions about kitchen design.",
      items: [
        {
          question: "How does a good layout improve workflow?",
          answer:
            "It puts the stations your team uses together in the order they use them, so cooks take fewer steps and cross paths less. That cuts delays at the busiest hours.",
        },
        {
          question: "Do I see the design before work starts?",
          answer:
            "Yes. You get the plan in 2D and 3D, we revise it with you, and we only start once you approve it.",
        },
        {
          question: "Is ventilation planned with the layout?",
          answer:
            "Yes. Ventilation, ducting and safety are drawn into the design, so the hood and ducts fit the kitchen you are building.",
        },
        {
          question: "What kinds of kitchens do you design?",
          answer:
            "Restaurants, cafés, catering kitchens, hotels, schools and hospitals. Message us with your space and menu and we will tell you how we would approach it.",
        },
      ],
    },
    related: ["fabrication", "ventilation", "setup"],
    cta: {
      heading: "Let's draw your kitchen.",
      lede: "Tell us what you are opening and the space you have.",
      whatsapp: "Hi KE, I'd like a kitchen layout designed. Can we talk?",
    },
    schema: {
      name: "Commercial kitchen design",
      serviceType: "Commercial kitchen layout design in 2D and 3D",
    },
    seo: {
      title: "Commercial Kitchen Design",
      seoTitle: "Commercial Kitchen Design & Layout | 2D and 3D | KE",
      slug: "commercial-kitchen-design",
      description:
        "Commercial kitchen layouts in 2D and 3D, with ventilation, ducting and equipment placement planned for your workflow. Approve it before we build.",
      focusKeyword: "commercial kitchen design",
      secondaryKeywords:
        "restaurant kitchen design, kitchen layout design, 3d kitchen design, commercial kitchen layout, restaurant kitchen layout, kitchen design for small restaurant, kitchen consultant, restaurant consultant",
    },
  },

  fabrication: {
    key: "fabrication",
    pageKey: "service-fabrication",
    name: "Stainless steel fabrication",
    card: "Tables, racks, cabinets, sinks and hoods made to your layout.",
    img: PAGE_IMAGES.serviceFabrication,
    alt: "Fabricators working on a stainless steel counter for a commercial kitchen",
    h1: ["Stainless steel, ", "built", " to your layout."],
    lede: "Custom stainless steel work tables, racks, cabinets, trolleys, sinks, bain maries and hoods for commercial kitchens, made to your layout.",
    intro: {
      label: "What we do",
      heading: "Steel that fits your room.",
      paragraphs: [
        "A stainless steel kitchen suits a commercial space because the metal resists heat and corrosion and wipes clean. Catalogue sizes rarely match a real room, so we fabricate each piece to the layout instead.",
        "Our stainless steel fabrication covers the pieces a working kitchen needs: work tables, racks, storage cabinets, trolleys, a hand wash sink, bain maries, plate warmers, cold service units and exhaust hoods. Hoods are made in 16 and 18 gauge steel, in custom sizes.",
      ],
    },
    steps: {
      label: "How it works",
      heading: "From layout to fitted steel.",
      lede: "The drawing comes first, so every piece is cut to size once.",
      items: [
        {
          title: "Agree the layout",
          text: "We work from your approved kitchen layout, or help you draw one.",
        },
        {
          title: "Confirm each piece",
          text: "Sizes, tiers and finishes are checked against the room before we start.",
        },
        {
          title: "Fabricate",
          text: "We make the tables, racks, cabinets and hoods to those sizes.",
        },
        {
          title: "Fit and connect",
          text: "Each piece is fitted, connected and tested in your kitchen.",
        },
      ],
    },
    list: {
      label: "What we make",
      heading: "The pieces a kitchen runs on.",
      lede: "Each item is made to size. Ask for anything that is not listed.",
      items: [
        "Work tables with 1, 2 or 3 tiers",
        "Racks: perforated, solid and wire",
        "Wall and base storage cabinets, and janitorial cabinets",
        "Pot, banquet and basket trolleys",
        "Hand wash sinks",
        "Hot bain maries and bain pools",
        "Plate warmers",
        "Cold service units and cabins",
        "Exhaust hoods: block, double-sided and taper",
      ],
    },
    faq: {
      heading: "Questions about steel fabrication.",
      items: [
        {
          question: "Why choose stainless steel for a commercial kitchen?",
          answer:
            "It resists heat and corrosion and wipes clean, which suits wet, hot and busy kitchens.",
        },
        {
          question: "Can you make pieces to our exact size?",
          answer:
            "Yes. Custom sizes to fit the layout are the point of fabricating instead of buying standard units.",
        },
        {
          question: "What gauge are your exhaust hoods?",
          answer: "Our hoods are made in 16 and 18 gauge stainless steel.",
        },
        {
          question: "Can you fit the steel as well as make it?",
          answer:
            "Yes. We fit and connect each piece in your kitchen, and we can plan the hood and ducting with it.",
        },
      ],
    },
    related: ["design", "ventilation", "setup"],
    cta: {
      heading: "Send us your measurements.",
      lede: "Tell us what you need made and the space it goes in.",
      whatsapp: "Hi KE, I need stainless steel fabrication for my kitchen. Can we talk?",
    },
    schema: {
      name: "Stainless steel kitchen fabrication",
      serviceType: "Custom stainless steel fabrication for commercial kitchens",
    },
    seo: {
      title: "Stainless Steel Fabrication",
      seoTitle: "Stainless Steel Kitchen Fabrication in Pakistan | KE",
      slug: "stainless-steel-fabrication",
      description:
        "Custom stainless steel work tables, racks, cabinets, trolleys, sinks, bain maries and hoods for commercial kitchens, made to your layout.",
      focusKeyword: "stainless steel kitchen",
      secondaryKeywords:
        "stainless steel fabrication, stainless steel table, stainless steel work table, stainless steel rack, stainless steel trolley, stainless steel kitchen hood, ss fabrication, work table for restaurant",
    },
  },

  ventilation: {
    key: "ventilation",
    pageKey: "service-ventilation",
    name: "Hoods and ventilation",
    card: "Exhaust hoods, fans and filters, tested before handover.",
    img: PAGE_IMAGES.serviceVentilation,
    alt: "Installers fitting a stainless steel exhaust hood and fan in a commercial kitchen",
    h1: ["Clear air in a ", "busy", " kitchen."],
    lede: "SS exhaust hoods in 16 and 18 gauge, grease filters and imported single and three-phase fans, designed for your kitchen and tested before handover.",
    intro: {
      label: "What we do",
      heading: "A hood that clears the heat.",
      paragraphs: [
        "A commercial kitchen exhaust hood pulls heat, smoke and grease out of the room. When it is too small or the fan is wrong, the kitchen fills with heat and grease collects where it should not. We build these for commercial kitchens, from high-volume restaurants and hotel kitchens to school canteens.",
        "We design the hood and the ventilation system around your layout. That includes the hood itself, the exhaust fan, grease filters and fresh air. We start with a site inspection and an airflow assessment that includes an ACH (air changes per hour) calculation, then we size the hood and duct to match.",
        "Hoods come in block, double-sided, taper and wall types, in 16 and 18 gauge stainless steel and custom sizes. Fans are imported industrial blower, SWSI, tube axial and cabinet fans, in single phase and three phase.",
      ],
    },
    steps: {
      label: "How it works",
      heading: "Seven steps, tested in front of you.",
      lede: "You can see the system work before you pay for it.",
      items: [
        {
          title: "Site inspection",
          text: "We inspect the kitchen and assess airflow, including an ACH calculation.",
        },
        {
          title: "Hood and duct design",
          text: "Hood and duct measurements are designed to your layout.",
        },
        {
          title: "Hood fabrication",
          text: "The hood is fabricated in 16 or 18 gauge stainless steel.",
        },
        {
          title: "Fan installation",
          text: "Imported industrial fans are installed, single or three phase.",
        },
        {
          title: "Grease filters",
          text: "Baffle or standard grease filters are fitted to the hood.",
        },
        {
          title: "Testing with you",
          text: "We test the system in front of you before handover.",
        },
        {
          title: "Handover",
          text: "We hand over with a cleaning demonstration and train your staff.",
        },
      ],
    },
    list: {
      label: "What's included",
      heading: "Hoods, fans and filters.",
      lede: "Choose the parts you need, or have us plan the whole system.",
      items: [
        "Block, double-sided, taper and wall type hoods",
        "Blower, SWSI, tube axial and cabinet fans",
        "Single phase and three phase options",
        "Baffle and standard grease filters",
        "Fresh air grills",
        "Airflow assessment with ACH calculation",
        "Staff training on cleaning and use",
      ],
    },
    proof: {
      label: "On site",
      heading: "Ventilation we have fitted.",
      text: "You can visit ongoing work sites to see how we install. Recent ventilation projects include these kitchens.",
      clients: ["Al Adeeb", "Café Hawai", "Olive Tree"],
    },
    faq: {
      heading: "Questions about hoods and ventilation.",
      items: [
        {
          question: "What is an ACH calculation?",
          answer:
            "ACH means air changes per hour: how many times the air in the room is replaced each hour. We use it in our airflow assessment to size the hood and fan for your kitchen.",
        },
        {
          question: "Should I choose single phase or three phase fans?",
          answer:
            "We supply both. Larger fans usually run on three phase, and smaller ones on single phase, but the right choice depends on your kitchen and your power supply. We recommend after the site inspection.",
        },
        {
          question: "How do I keep a hood clean and safe?",
          answer:
            "Grease that builds up in hoods, filters and ducts is a fire risk, so clean filters and deep cleaning matter. We train your team on daily cleaning, and we offer filter replacement and grease deep cleaning through maintenance.",
        },
        {
          question: "Do you test the system before handover?",
          answer:
            "Yes. We test the system in front of you, then hand over with a cleaning demonstration and staff training.",
        },
      ],
    },
    related: ["ducting", "fabrication", "maintenance"],
    cta: {
      heading: "Book a site inspection.",
      lede: "We assess your kitchen's airflow before we recommend a hood or fan.",
      whatsapp: "Hi KE, I need a kitchen exhaust hood and ventilation. Can we talk?",
    },
    schema: {
      name: "Commercial kitchen exhaust hood and ventilation",
      serviceType: "Kitchen exhaust hood design, fabrication and ventilation installation",
    },
    seo: {
      title: "Hoods and Ventilation",
      seoTitle: "Commercial Kitchen Exhaust Hood & Ventilation | KE",
      slug: "kitchen-exhaust-hood",
      description:
        "SS exhaust hoods in 16 and 18 gauge, grease filters and imported single and three-phase fans, designed for your kitchen and tested before handover.",
      focusKeyword: "kitchen exhaust hood",
      secondaryKeywords:
        "kitchen exhaust system, commercial kitchen hood, kitchen hood installation, exhaust hood installation, kitchen ventilation system, kitchen ventilation, stainless steel kitchen hood, kitchen hood filter, kitchen exhaust fan, industrial exhaust fan, fresh air fan",
    },
  },

  ducting: {
    key: "ducting",
    pageKey: "service-ducting",
    name: "Kitchen ducting",
    card: "Sealed GI ducting with dampers, measured to your hood.",
    img: PAGE_IMAGES.serviceDucting,
    alt: "Galvanised iron exhaust ducting running from a kitchen hood to the roof",
    h1: ["GI ducting, ", "sealed", " and routed right."],
    lede: "Heavy-duty GI exhaust ducting with sealed seams, fire and VCD dampers and fresh air grills, measured to your hood layout and installed neatly.",
    intro: {
      label: "What we do",
      heading: "Ducts that carry it away.",
      paragraphs: [
        "Ducting carries kitchen exhaust out of the building and fresh air in. We make and fit exhaust and fresh air ducting for commercial kitchens.",
        "We make ducts from heavy-duty galvanised iron (GI), a coated steel that resists rust. Every seam is sealed and the installation is leak proof. Where it is needed we add insulation, which reduces condensation and noise.",
        "Duct measurements are designed to your hood and layout. We route the ducts neatly with minimal visual impact and conceal the cabling, so the work looks finished as well as functioning.",
      ],
    },
    steps: {
      label: "How it works",
      heading: "Measured, made, sealed.",
      lede: "Duct work follows the hood design, so the two fit together.",
      items: [
        {
          title: "Measure to the layout",
          text: "Duct sizes and routes are designed around your hood and kitchen.",
        },
        {
          title: "Fabricate in GI",
          text: "Ducts are made from heavy-duty galvanised iron.",
        },
        {
          title: "Seal every seam",
          text: "Seams are sealed so the ducting does not leak.",
        },
        {
          title: "Install and finish",
          text: "Ducts are routed neatly, insulated where needed, with cabling concealed.",
        },
      ],
    },
    list: {
      label: "What's included",
      heading: "Ducts and the parts that go with them.",
      lede: "Everything the exhaust path needs, from one team.",
      items: [
        "Heavy-duty GI exhaust ducting",
        "Fire dampers",
        "VCD dampers",
        "Fresh air grills",
        "Insulation where required",
        "Repair or replacement of damaged ducting",
      ],
    },
    faq: {
      heading: "Questions about ducting.",
      items: [
        {
          question: "Why use GI ducting?",
          answer:
            "Galvanised iron is a coated steel that resists rust and is strong enough for heavy-duty kitchen exhaust work.",
        },
        {
          question: "What do fire and VCD dampers do?",
          answer:
            "A fire damper closes the duct to slow the spread of fire through it. A VCD (volume control damper) lets the airflow be adjusted. We supply both.",
        },
        {
          question: "Can you fix leaking or damaged ducts?",
          answer: "Yes. We repair or replace damaged ducting as part of our maintenance work.",
        },
        {
          question: "Do you plan ducting with the hood?",
          answer:
            "Yes. Duct measurements are designed to the hood and the layout, so the two are planned together.",
        },
      ],
    },
    related: ["ventilation", "maintenance", "design"],
    cta: {
      heading: "Get your ducting measured.",
      lede: "Send us your hood layout or ask for a site visit.",
      whatsapp: "Hi KE, I need kitchen ducting. Can we talk?",
    },
    schema: {
      name: "Kitchen exhaust ducting",
      serviceType: "GI exhaust and fresh air ducting for commercial kitchens",
    },
    seo: {
      title: "Kitchen Ducting",
      seoTitle: "Kitchen Exhaust Ducting & Ductwork in Pakistan | KE",
      slug: "kitchen-ducting",
      description:
        "Heavy-duty GI exhaust ducting with sealed seams, fire and VCD dampers and fresh air grills, measured to your hood layout and installed neatly.",
      focusKeyword: "ducting work",
      secondaryKeywords:
        "ductwork, ducting, kitchen ducting, exhaust duct, kitchen exhaust duct, gi ducting, galvanized duct, duct installation, duct fabrication, fresh air duct",
    },
  },

  maintenance: {
    key: "maintenance",
    pageKey: "service-maintenance",
    name: "Maintenance and repair",
    card: "24/7 repairs, maintenance contracts and hood cleaning.",
    img: PAGE_IMAGES.serviceMaintenance,
    alt: "A Kitchen Engineering technician servicing a commercial kitchen appliance",
    h1: ["Repairs ", "today", ", not next week."],
    lede: "24/7 commercial kitchen repair, same-day fixes for ovens, fryers, dishwashers and mixers, maintenance contracts and hood and duct deep cleaning.",
    intro: {
      label: "What we do",
      heading: "Stay open when things break.",
      paragraphs: [
        "A broken oven or fryer costs you a service. Our commercial kitchen repair is available 24/7, and we repair dishwashers, ovens, fryers and mixers within 24 hours.",
        "You can also avoid the breakdown. We offer preventive and full-service maintenance contracts, so equipment is inspected before it fails. We stock spare parts for major international brands, and costs are transparent.",
        "Ventilation needs regular care because grease builds up in hoods, filters and ducts. Our ventilation maintenance covers inspection, grease deep cleaning, filter replacement and duct and fan repair or replacement. We can clean outside your opening hours so service is not interrupted.",
      ],
    },
    steps: {
      label: "How it works",
      heading: "From call to fixed.",
      lede: "Six steps, and you know the cost before we start.",
      items: [
        { title: "You contact us", text: "Message or call, any hour." },
        {
          title: "Inspection scheduled",
          text: "We schedule an inspection within hours.",
        },
        {
          title: "Diagnosis",
          text: "We diagnose the fault onsite or remotely.",
        },
        {
          title: "Fix or parts",
          text: "We repair it, or fit replacement parts.",
        },
        {
          title: "Test and approval",
          text: "We test the work and you approve it.",
        },
        {
          title: "Training",
          text: "We show your team how to prevent a repeat.",
        },
      ],
    },
    list: {
      label: "What we look after",
      heading: "Equipment and ventilation.",
      lede: "For restaurants, cafés, catering kitchens, schools and hospitals.",
      items: [
        "Repairs on dishwashers, ovens, fryers and mixers within 24 hours",
        "Preventive and full-service maintenance contracts",
        "Hood, duct and fan inspection",
        "Grease deep cleaning and filter replacement",
        "Duct and fan repair or replacement",
        "Cleaning outside your opening hours",
        "Spare parts for major international brands",
        "Staff training on cleaning, shutdown and warning signs",
      ],
    },
    faq: {
      heading: "Questions about maintenance and repair.",
      items: [
        {
          question: "Are you really available 24/7?",
          answer:
            "Yes. Maintenance and repair support runs 24/7, and we schedule inspections within hours of your call.",
        },
        {
          question: "How fast do you repair equipment?",
          answer:
            "We repair dishwashers, ovens, fryers and mixers within 24 hours, and offer same-day repair.",
        },
        {
          question: "What does a maintenance contract include?",
          answer:
            "We offer preventive and full-service contracts. Message us with your equipment and we will tell you what a contract would cover.",
        },
        {
          question: "Can you clean our hood and ducts?",
          answer:
            "Yes. Our ventilation maintenance includes grease deep cleaning, filter replacement and duct and fan repair, and we can work outside your opening hours.",
        },
      ],
    },
    related: ["ventilation", "ducting", "setup"],
    cta: {
      heading: "Something broken?",
      lede: "Message us now. We answer 24/7.",
      whatsapp: "Hi KE, I need a repair or a maintenance contract for my kitchen.",
    },
    schema: {
      name: "Commercial kitchen maintenance and repair",
      serviceType: "Commercial kitchen equipment repair, maintenance contracts and hood cleaning",
    },
    seo: {
      title: "Maintenance and Repair",
      seoTitle: "Commercial Kitchen Maintenance & Repair, 24/7 | KE",
      slug: "commercial-kitchen-maintenance",
      description:
        "24/7 commercial kitchen repair, same-day fixes for ovens, fryers, dishwashers and mixers, maintenance contracts and hood and duct deep cleaning.",
      focusKeyword: "commercial kitchen appliance repair",
      secondaryKeywords:
        "kitchen hood repair, kitchen hood cleaning, hood cleaning, oven repair, commercial dishwasher repair, commercial appliance repair, annual maintenance contract, after sales service, kitchen equipment maintenance",
    },
  },
  pos: {
    key: "pos",
    pageKey: "service-pos",
    name: "POS systems",
    quoteName: "POS system",
    card: "Terminals, printers, cash drawers and software.",
    img: PAGE_IMAGES.servicePos,
    alt: "A cashier taking an order on a touchscreen POS terminal at a restaurant counter",
    h1: ["POS that keeps the ", "kitchen", " in sync."],
    lede: "Branded POS terminals, thermal printers and cash drawers with cloud, inventory and accounting software, installed for you and supported 24/7.",
    intro: {
      label: "What we do",
      heading: "From the order to the pass.",
      paragraphs: [
        "A point of sale (POS) system takes the order, prints the bill and sends the order to the kitchen. It also records what sold, so you can see your stock and your day.",
        "HS Trading Co. imports branded hardware, and Kitchen Engineering is the authorised seller, integrator and local service partner.",
        "Packages run from entry level to premium. You choose single or dual screen, and a network kitchen printer or a rear kitchen display.",
      ],
    },
    steps: {
      label: "How it works",
      heading: "Build your package.",
      lede: "Pick what your counter needs. We install it.",
      items: [
        { title: "Screens", text: "A single or dual screen terminal." },
        { title: "Kitchen orders", text: "A network kitchen printer or a rear kitchen display." },
        {
          title: "Accessories",
          text: "Cash drawer, receipt printer, wireless keyboard and mouse.",
        },
        { title: "Installation", text: "We set up the full package for you." },
      ],
    },
    list: {
      label: "What's included",
      heading: "Hardware and software.",
      lede: "Choose the modules your business uses.",
      items: [
        "POS terminals",
        "Industrial cash drawers",
        "Fast thermal and receipt printers",
        "Cloud sync",
        "Inventory and sales analytics",
        "Accounting",
        "Loyalty and CRM",
        "RFID",
      ],
    },
    proof: {
      label: "On site",
      heading: "Who uses our POS.",
      text: "POS clients include these businesses.",
      clients: ["Coffee Works", "ASF Foundation"],
    },
    faq: {
      heading: "Questions about POS systems.",
      items: [
        {
          question: "What comes in a POS package?",
          answer:
            "A terminal with a single or dual screen, a kitchen printer or kitchen display, a cash drawer, printers and full installation. Packages run from entry level to premium.",
        },
        {
          question: "What can the software do?",
          answer:
            "Modules include cloud sync, inventory and sales analytics, accounting, loyalty, CRM and RFID.",
        },
        {
          question: "How do I get support?",
          answer: "Support runs 24/7 through a WhatsApp group and remote access with AnyDesk.",
        },
        {
          question: "How much does a POS system cost?",
          answer:
            "The price depends on the hardware and software you choose, so we quote each package.",
        },
      ],
    },
    related: ["setup", "design", "maintenance"],
    cta: {
      heading: "Plan your counter.",
      lede: "Tell us how you take orders and we will suggest a package.",
      whatsapp: "Hi KE, I need a POS system for my business. Can we talk?",
    },
    schema: {
      name: "Restaurant POS systems",
      serviceType: "Point of sale hardware, software, installation and support",
    },
    seo: {
      title: "POS Systems",
      seoTitle: "Restaurant POS System in Pakistan: Hardware & Software | KE",
      slug: "restaurant-pos-system",
      description:
        "Branded POS terminals, thermal printers and cash drawers with cloud, inventory and accounting software. Build your package and get 24/7 support.",
      focusKeyword: "pos system",
      secondaryKeywords:
        "restaurant pos system, pos software, point of sale software, pos machine, pos machine price in pakistan, restaurant pos, cloud pos, thermal printer, cash drawer",
    },
  },
};
