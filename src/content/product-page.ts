// Copy shared by every product page. Per-product text comes from the dashboard (docs/02);
// these lines are the same for every machine, so they live in code, not in each product.

export const productPageCopy = {
  availability: {
    in_stock: "In stock",
    on_order: "On order",
    discontinued: "Discontinued",
  },
  price: {
    onRequest: "Price on request",
    rangeNote: "Machine only. Shipping to your city is added to the quote.",
    requestNote: "Tell us what you need and we'll send a price within one working day.",
  },
  ctas: {
    quote: "Get a quote",
    whatsapp: "WhatsApp",
    buy: "Buy now",
  },
  trust: ["Shipped across Pakistan", "Spare parts in Karachi", "Warranty and service"],
  sections: {
    overview: "Overview",
    specs: "Specifications",
    specsHeading: "The numbers that matter.",
    more: "More about this machine",
    related: "Related",
    relatedHeading: "You may also need.",
    relatedView: "View equipment",
    relatedAll: (category: string) => `All ${category.toLowerCase()}`,
    sizeGroup: "Size and weight",
    dimsCaption: "Outside dimensions · leave 100 mm behind for water and power",
  },
  /** Shown under "More about this machine" after the product's own text. */
  shared: {
    shippingHeading: "Shipping across Pakistan",
    shipping:
      "We ship from Karachi to Lahore, Islamabad and every other city in Pakistan, packed and insured. Single machines arrive ready to connect. Installation is included when we build your",
    serviceHeading: "Service and spare parts",
    service:
      "We keep common parts in Karachi and service the equipment we sell. Warranty terms are confirmed in writing with your quote.",
    priceHeading: "What the price covers",
    priceRange:
      "The range is for the machine alone. Shipping to your city and any extras you need are added to your quote.",
    priceRequest:
      "Prices depend on the configuration and current stock. Send a quote request and we'll reply within one working day.",
    kitchenLink: "full commercial kitchen",
  },
  quote: {
    label: "Get a quote",
    heading: "We'll call you with a price.",
    needLegend: "What do you need?",
    needs: { product: "This machine", several: "Several pieces", kitchen: "Full kitchen build" },
    name: "Your name",
    phone: "Phone or WhatsApp",
    phonePlaceholder: "03xx xxxxxxx",
    city: "City",
    business: "Business",
    businessPlaceholder: "Café, restaurant, hotel…",
    addNote: "+ Add a note",
    note: "Note",
    notePlaceholder: "Quantity, timeline, anything we should know",
    submit: "Send enquiry",
    sending: "Sending…",
    whatsappAlt: "Rather chat?",
    whatsappLink: "WhatsApp us about this machine",
    nameError: "Please add your name.",
    phoneError: "Please add a Pakistani mobile number, e.g. 0300 1234567.",
    failed: "Something went wrong. Please try again or WhatsApp us.",
    sentLabel: "Enquiry sent",
    sentHeading: (first: string) => `Thanks, ${first}. We'll be in touch.`,
    sentBody: (phone: string, product: string) =>
      `We'll call ${phone} within one working day with a price for the ${product.toLowerCase()}.`,
    back: "Back to the machine",
    close: "Close",
  },
  cities: [
    "Karachi",
    "Lahore",
    "Islamabad",
    "Rawalpindi",
    "Faisalabad",
    "Multan",
    "Peshawar",
    "Hyderabad",
    "Quetta",
  ],
} as const;
