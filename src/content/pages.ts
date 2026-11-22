/**
 * Copy for the About, Contact and Commercial Kitchen Setup pages. Coded (not dashboard
 * managed). Facts marked in `_reference/prototypes/pages/UNCONFIRMED.md` are placeholders
 * until the client confirms them.
 */

/** Headline split around its crimson word. */
export type Parts = readonly [string, string, string];

export const PAGE_IMAGES = {
  aboutHero: "/site/about-hero.jpg",
  setupHero: "/site/setup-hero.jpg",
  b2bHero: "/site/b2b-hero.jpg",
  setupMeasure: "/site/setup-measure.jpg",
  setupDrawing: "/site/setup-drawing.jpg",
  setupFabrication: "/site/setup-fabrication.jpg",
  setupInstall: "/site/setup-install.jpg",
  setupHandover: "/site/setup-handover.jpg",
  contactHero: "/site/contact-hero.jpg",
  faqHero: "/site/faq-hero.jpg",
  restaurant: "/site/kitchen-restaurant.jpg",
  bakery: "/site/kitchen-bakery.jpg",
  banquet: "/site/kitchen-banquet.jpg",
  handover: "/site/kitchen-handover.jpg",
  crew1: "/site/crew-1.jpg",
  crew2: "/site/crew-2.jpg",
  crew3: "/site/crew-3.jpg",
} as const;

export const PROCESS = [
  {
    title: "Measure",
    text: "We visit, measure the room and check power, gas, water and drainage.",
  },
  {
    title: "Design",
    text: "A layout drawn to scale around your menu. Revised until you're happy.",
  },
  { title: "Fabricate", text: "Counters, hoods and shelving made in our Karachi workshop." },
  { title: "Install", text: "Every machine fitted, connected and tested before we hand over." },
  { title: "Service", text: "We train your team and stay on call after opening day." },
] as const;

export const aboutCopy = {
  hero: {
    h1: ["Kitchen builders, for ", "kitchen", " people."] as Parts,
    lede: "We design, fabricate, supply and install commercial kitchens from our workshop in Karachi, for owners across Pakistan.",
    alt: "Three Kitchen Engineering fabricators in red hard hats with welding sparks behind them",
  },
  statement: [
    "Most kitchens are put together by three different businesses. A fabricator, a supplier and an installer. We are all three, so there is ",
    "one crew",
    " to call when something needs fixing.",
  ],
  story: {
    label: "Our story",
    heading: "One window for your whole kitchen.",
    p1: "Kitchen Engineering & HS Trading Co. is a one-window solution for commercial and home kitchens: POS systems, ventilation, imported and branded equipment, and custom stainless steel fabrication, from one team.",
    p2: "We grew from one warehouse to three to take on larger, high-end projects, and we deliver over 15 projects every month. Our after-sales service runs 24/7.",
    img: PAGE_IMAGES.setupFabrication,
    alt: "Fabricators working on a stainless steel counter in the KE workshop in Karachi",
    caption: "KE / Karachi",
  },
  jobs: {
    label: "What we do",
    heading: "Three jobs, one crew.",
    items: [
      {
        title: "We build.",
        text: "Custom stainless steel fabrication, 2D and 3D layouts, ventilation and ducting, and fire suppression, made to fit your room, not a catalogue size.",
      },
      {
        title: "We supply.",
        text: "Imported and branded equipment, from coffee machines and ovens to refrigeration and warewashing, plus POS systems, delivered across Pakistan.",
      },
      {
        title: "We stay.",
        text: "We fit every machine, connect it and test it. After handover, maintenance and repair is available 24/7, because a kitchen is only as good as its worst day.",
      },
    ],
  },
  process: { label: "How a build runs", heading: "Measured before it's built." },
  crew: {
    label: "The crew",
    heading: "The people behind your kitchen.",
    lede: "Led by founder Saifuddin Najmuddin, who has worked in this field for 10 years alongside his father. Specialists cover POS systems, kitchen equipment, ventilation and ducting. Certified by Interface and verified by the Pakistan Engineering Council.",
    // Stand-in portraits and roles until real staff photos are supplied.
    people: [
      { img: PAGE_IMAGES.crew1, role: "POS systems", alt: "Kitchen Engineering POS specialist" },
      {
        img: PAGE_IMAGES.crew2,
        role: "Kitchen equipment",
        alt: "Kitchen Engineering equipment specialist",
      },
      {
        img: PAGE_IMAGES.crew3,
        role: "Ventilation and ducting",
        alt: "Kitchen Engineering ventilation specialist",
      },
    ],
  },
  principles: {
    label: "How we work",
    heading: "Plain words. Straight answers.",
    items: [
      {
        title: "We say what we make.",
        text: "“Welded by us” means we fabricated it. Machines we resell are labelled as supplied, with the brand named.",
      },
      {
        title: "We show prices.",
        text: "A PKR range wherever we can. “On request” only when the specification decides the cost.",
      },
      {
        title: "We help first-timers.",
        text: "Opening your first café? Ask us anything. You don't need trade terms, and no kitchen is too small.",
      },
      {
        title: "We pick up the phone.",
        text: "Message us. A real person answers, and tells you what it takes.",
      },
    ],
  },
  kitchens: {
    label: "Kitchens",
    heading: "Kitchens that keep up.",
    tiles: [
      { img: PAGE_IMAGES.restaurant, tag: "Restaurant", title: "Hot line, built to rush" },
      { img: PAGE_IMAGES.banquet, tag: "Hotel", title: "Banquet kitchen" },
      { img: PAGE_IMAGES.bakery, tag: "Bakery", title: "Oven, counter and pass" },
      { img: PAGE_IMAGES.handover, tag: "Restaurant", title: "Tandoor and karahi range" },
    ],
    clientsLabel: "Trusted by kitchens across Pakistan",
  },
  cta: {
    label: "Next step",
    heading: "Got a kitchen in mind?",
    lede: "Tell us what you're opening. We'll tell you what it takes, and what it costs.",
    whatsapp: "Hi KE, I read your About page and I'd like to talk about a kitchen.",
    img: PAGE_IMAGES.setupHero,
  },
};

export const setupCopy = {
  hero: {
    tag: "Commercial kitchen setup",
    h1: ["Commercial kitchen setup in ", "Karachi", "."] as Parts,
    lede: "Restaurant kitchen design, stainless steel fabrication, equipment and installation for cafés, restaurants, bakeries and hotels across Pakistan. One crew, one quote.",
    alt: "A half-finished commercial kitchen in Karachi with a new exhaust hood frame being measured",
  },
  who: {
    label: "Who it's for",
    heading: "Whatever you're opening.",
    lede: "A corner coffee counter or a hotel banquet kitchen. We build to your menu, your space and your budget.",
    note: "First time opening? Start anyway. We'll explain everything in plain words.",
    tiles: [
      {
        img: PAGE_IMAGES.bakery,
        title: "Cafés and bakeries",
        text: "Coffee bars, ovens, pastry counters and dessert shops.",
      },
      {
        img: PAGE_IMAGES.restaurant,
        title: "Restaurants",
        text: "Karahi lines, tandoor, prep and wash-up laid out for your busiest night.",
      },
      {
        img: PAGE_IMAGES.banquet,
        title: "Hotels and banquets",
        text: "Banquet and in-house kitchens built to run all day.",
      },
      {
        img: PAGE_IMAGES.handover,
        title: "Food brands",
        text: "Cloud kitchens, fast food and central production.",
      },
    ],
  },
  process: {
    label: "The process",
    heading: "Measured before it's built.",
    lede: "Five steps, one crew. You approve the drawing before any steel is cut.",
    photos: [
      {
        img: PAGE_IMAGES.setupMeasure,
        alt: "A KE site engineer measuring an unfinished commercial kitchen in Karachi",
        caption: "Site visit and measurement",
      },
      {
        img: PAGE_IMAGES.setupDrawing,
        alt: "Two engineers reviewing a kitchen floor plan with a scale ruler",
        caption: "Layout drawn to scale",
      },
      {
        img: PAGE_IMAGES.setupInstall,
        alt: "Installers fitting a stainless steel exhaust hood and ducting",
        caption: "Hood and ducting installation",
      },
    ],
  },
  /** Drag-to-compare under "What's included". AI-generated illustration, not a client project. */
  compare: {
    before: "Empty room",
    after: "Opening day",
    beforeImg: "/site/compare-before.jpg",
    afterImg: "/site/compare-after.jpg",
    beforeAlt: "A bare, unfinished restaurant kitchen shell with raw walls and no equipment",
    afterAlt:
      "The same room fitted out with stainless steel tables, a range and exhaust hood, and two cooks at work",
    caption: "Illustration: the same room, before and after a fit-out.",
  },
  included: {
    label: "What's included",
    heading: "One quote. One crew.",
    lede: "Everything between an empty room and opening day sits in a single quote, so nothing falls between suppliers.",
    items: [
      "Site visit and measurements",
      "Layout drawn to scale, with revisions",
      "Custom stainless steel fabrication",
      "Equipment supply, from machines we stock or specify",
      "Hood, ducting, gas and electrical connection",
      "Installation, testing and team training",
      "Support after handover",
    ],
    img: PAGE_IMAGES.setupHandover,
    alt: "A restaurant owner and installer inside a finished stainless steel kitchen at handover",
    caption: "Handover day",
  },
  brief: {
    label: "Plan your kitchen",
    heading: "Start with four answers.",
    lede: "Answer four quick questions. We turn them into a message you can send us on WhatsApp, or use as an enquiry. No sign-up, no obligation.",
    reply: "We usually reply the same working day.",
    options: {
      biz: ["Café", "Restaurant", "Bakery", "Hotel", "Food brand", "Other"],
      size: ["Under 500 sq ft", "500–1,500 sq ft", "1,500+ sq ft", "Not sure yet"],
      when: ["Within 3 months", "3–6 months", "6+ months", "Just exploring"],
    },
    defaults: { biz: "Café", size: "Not sure yet", when: "Just exploring", city: "Karachi" },
  },
  faq: {
    label: "Before you ask",
    heading: "Questions owners ask first.",
    items: [
      {
        question: "How long does a full kitchen take?",
        answer:
          "Most builds take 6 to 10 weeks from approved drawing to handover. We give you a firm date once we've measured your space.",
      },
      {
        question: "Can I buy equipment only?",
        answer: "Yes. Order one machine or twenty. You don't have to commission a full build.",
      },
      {
        question: "What does it cost?",
        answer:
          "It depends on size and equipment. Send us your brief and we'll give you a written quote after the site visit.",
      },
    ],
  },
  cta: {
    label: "Next step",
    heading: "Let's measure your space.",
    lede: "Message us and book a site visit. We'll come to you.",
    whatsapp: "Hi KE, I'd like a site visit to plan my kitchen.",
    img: PAGE_IMAGES.aboutHero,
  },
};

export const contactCopy = {
  hero: {
    h1: ["Message us. A real ", "person", " answers."] as Parts,
    lede: "Tell us what you're opening or what you need. WhatsApp is fastest. We reply the same working day.",
    alt: "The Kitchen Engineering neon sign glowing over the open workshop door at night",
  },
  talk: {
    label: "Talk to us",
    tag: "Fastest · WhatsApp",
    heading: "Message us on WhatsApp.",
    open: "Open chat",
    whatsapp: "Hi KE, I'm on your Contact page.",
  },
  hours: "Mon to Sat, 10am to 7pm",
  visit: "Workshop address to be added. Visits by appointment.",
  form: {
    heading: "Send an enquiry.",
    lede: "We reply within one working day.",
    needLegend: "What do you need?",
    needs: [
      ["product", "One machine"],
      ["several", "Several machines"],
      ["kitchen", "A whole kitchen"],
    ],
    bizLegend: "Your business",
    biz: ["Café", "Restaurant", "Bakery", "Hotel", "Other"],
    nameError: "Your name, please.",
    phoneError: "Please add a Pakistani mobile number, e.g. 0300 1234567.",
    failed: "Something went wrong. Please try again or message us on WhatsApp.",
    sentLabel: "Received",
    sentBody:
      "We've got your enquiry and will reply within one working day. For something urgent, message us on WhatsApp.",
  },
};
