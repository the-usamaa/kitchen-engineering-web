/**
 * FAQs page questions. Coded copy (not dashboard-managed); also emitted as FAQPage
 * structured data. Placeholder wording until the client supplies the final list.
 */
export type Faq = { question: string; answer: string; category?: string };

export const FAQS: Faq[] = [
  {
    question: "Do you deliver outside Karachi?",
    answer: "Yes. We deliver equipment and provide our services all over Pakistan.",
    category: "Delivery",
  },
  {
    question: "Can you build a complete commercial kitchen?",
    answer:
      "Yes. We can plan, supply and install a commercial kitchen from start to end, or supply individual equipment for your own build.",
    category: "Projects",
  },
  {
    question: "How do I get a price?",
    answer:
      "Send an enquiry from any product page or message us on WhatsApp. Some products show a price range; others are priced on request.",
    category: "Pricing",
  },
];
