/**
 * FAQs page questions. Coded copy (not dashboard-managed); also emitted as FAQPage
 * structured data. Some answers (timelines, installments, warranty) are unconfirmed
 * placeholders: see _reference/prototypes/pages/UNCONFIRMED.md.
 */
export type Faq = { question: string; answer: string; category?: string };

export const FAQS: Faq[] = [
  {
    question: "Can you build a complete commercial kitchen?",
    answer:
      "Yes. We plan, supply and install a commercial kitchen from start to end: layout, steelwork, equipment, installation and training. Or we supply individual machines if you're building it yourself.",
    category: "Projects",
  },
  {
    question: "I'm opening my first caf\u00e9. Where do I start?",
    answer:
      "Message us with your space, your city and what you plan to serve. We'll tell you what you need and what can wait. You don't need trade terms, and no kitchen is too small.",
    category: "Projects",
  },
  {
    question: "Do you visit the site?",
    answer:
      "Yes. We measure your space and check power, gas, water and drainage before we draw anything. Site visits in Karachi are free. Outside Karachi we agree travel with you first.",
    category: "Projects",
  },
  {
    question: "How long does a full kitchen take?",
    answer:
      "Most builds take 6 to 10 weeks from approved drawing to handover, depending on size and how much steelwork is custom. We give you a firm date after the site visit.",
    category: "Projects",
  },
  {
    question: "Can you work with my architect or contractor?",
    answer:
      "Yes. We work from your drawings, or we draw the kitchen layout for them to build around.",
    category: "Projects",
  },
  {
    question: "How do I get a price?",
    answer:
      "Send an enquiry from any equipment page or message us on WhatsApp. Many machines show a PKR price range. Others are priced on request because the specification changes the cost.",
    category: "Pricing",
  },
  {
    question: "Is the price on the site final?",
    answer:
      "A range is a guide. Your written quote confirms the exact price, including delivery and installation.",
    category: "Pricing",
  },
  {
    question: "Do you offer installments?",
    answer:
      "For larger kitchen builds we can split payment into stages, tied to the drawing, fabrication, delivery and handover. Ask us when you send your brief.",
    category: "Pricing",
  },
  {
    question: "Do you deliver outside Karachi?",
    answer:
      "Yes. We deliver equipment and provide our services all over Pakistan.",
    category: "Delivery",
  },
  {
    question: "How long does delivery take?",
    answer:
      "Machines we hold in stock leave within a few working days. Items on order take longer. We tell you the date before you pay.",
    category: "Delivery",
  },
  {
    question: "Do you sell gas as well as electric machines?",
    answer:
      "Yes. Many machines come in both. Gas helps where power is unreliable, and you can filter the catalogue by power source.",
    category: "Equipment",
  },
  {
    question: "Is the equipment new?",
    answer:
      "Yes. Everything we supply is new and comes with its manufacturer's warranty. We label each machine as supplied by us or made by us.",
    category: "Equipment",
  },
  {
    question: "Can you make something that isn't in the catalogue?",
    answer:
      "Yes. Counters, hoods, shelving, trolleys and wash-up lines are made to size in our workshop. Send us a sketch or a measurement.",
    category: "Equipment",
  },
  {
    question: "Do you offer warranty and service?",
    answer:
      "Supplied machines carry the manufacturer's warranty, and we handle claims for you. Our own steelwork is covered by our workmanship warranty. We stay on call after handover.",
    category: "After sale",
  },
  {
    question: "Can you train my team?",
    answer:
      "Yes. We test every machine on site and show your team how to use and clean it before we leave.",
    category: "After sale",
  },
  // From the FAQ page of kitchenengineering.com.pk.
  {
    question: "What are ventilation solutions and why do they matter for my kitchen?",
    answer:
      "Ventilation ensures a safe kitchen by circulating air and removing excess heat, smoke and odours. It keeps the workspace comfortable and healthy.",
    category: "Services",
  },
  {
    question: "How can a POS system streamline my kitchen operations?",
    answer:
      "A POS system gives you an easy interface for order processing, inventory management and sales tracking, which improves workflow and customer service.",
    category: "Services",
  },
  {
    question: "What do exhaust and fresh air fans do?",
    answer:
      "They improve air quality by removing stale air and bringing fresh air into the kitchen, which keeps the space pleasant and reduces airborne contaminants.",
    category: "Services",
  },
  {
    question: "How does consulting and layout design help my workflow?",
    answer:
      "Our expert 2D and 3D designs optimise how your kitchen works, so the layout is efficient, ergonomic and fits your needs.",
    category: "Services",
  },
  {
    question: "How can I improve energy efficiency in my kitchen?",
    answer:
      "We offer eco-friendly kitchen appliances and systems that reduce energy use and lower running costs.",
    category: "Services",
  },
  {
    question: "How does fire suppression protect my kitchen?",
    answer:
      "Advanced fire suppression technology detects and extinguishes fires quickly, limiting damage and keeping your kitchen and staff safe.",
    category: "Services",
  },
  {
    question: "What does your maintenance and repair service include?",
    answer:
      "Regular inspections, troubleshooting and repairs of kitchen equipment, to keep operations smooth and prevent unexpected breakdowns. Our after-sales service is available 24/7.",
    category: "Services",
  },
];
