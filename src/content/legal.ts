/**
 * Coded copy for the Privacy policy and Terms pages. The old WordPress site had neither, so
 * both are written from how this site actually works (forms, WhatsApp, analytics).
 * Have the client's lawyer review before launch.
 */
export type LegalBlock = string | { list: string[] };
export type LegalSection = { id: string; heading: string; body: LegalBlock[] };

export const LEGAL_UPDATED = "18 November 2026";
export const LEGAL_COMPANY = "Kitchen Engineering";

export const privacyCopy = {
  title: ["Your information, ", "handled", " with care."] as const,
  lede: "What we collect when you use this website, why we collect it, and the choices you have.",
  sections: [
    {
      id: "who-we-are",
      heading: "Who we are",
      body: [
        "Kitchen Engineering supplies and builds commercial kitchens and sells kitchen equipment from Karachi, Pakistan, and serves customers across the country. This policy covers this website. When we say “we” or “us”, we mean Kitchen Engineering.",
      ],
    },
    {
      id: "what-we-collect",
      heading: "What we collect",
      body: [
        "We collect only what we need to answer you and to keep the site working.",
        {
          list: [
            "Enquiry and contact forms: your name, phone number, email address, company, city and the message you write, plus the product or page you were looking at.",
            "Quote requests: the equipment you ask about, quantities and any project details you share.",
            "WhatsApp and calls: if you tap a WhatsApp or call button, we record that the tap happened and which page it came from. The conversation itself happens in WhatsApp or by phone, under their rules.",
            "Technical data: your browser, device type, approximate location from your IP address and the pages you visit, collected through analytics.",
          ],
        },
        "We do not ask for card numbers or bank details on this website, and you should not send them through the forms.",
      ],
    },
    {
      id: "how-we-use-it",
      heading: "How we use it",
      body: [
        {
          list: [
            "To reply to your enquiry, prepare a quote and follow up on it.",
            "To plan, deliver and install your equipment or kitchen, and to look after it afterwards.",
            "To understand which pages are useful and fix the ones that are not.",
            "To protect the site from spam and abuse.",
            "To meet our legal, tax and accounting obligations.",
          ],
        },
        "We do not sell your personal information. We only send marketing messages to people who have asked to hear from us, and every message tells you how to stop.",
      ],
    },
    {
      id: "cookies-analytics",
      heading: "Cookies and analytics",
      body: [
        "This site uses a small number of cookies and similar tools:",
        {
          list: [
            "Google Analytics 4 to count visits and see how pages are used.",
            "Microsoft Clarity to see anonymised recordings and heatmaps of how people move around the site, which helps us fix confusing pages. Clarity masks what you type into forms.",
            "Cloudflare Turnstile on our forms to tell real people from bots.",
            "Essential cookies that keep the site secure and remember basic settings.",
          ],
        },
        "Where a cookie notice is shown, Google Analytics and Clarity run without cookies until you accept. If you decline, they are not loaded again in that browser.",
        "You can block or delete cookies in your browser settings, and the site will still work, although some features may behave differently.",
      ],
    },
    {
      id: "who-we-share-with",
      heading: "Who we share it with",
      body: [
        "We share information only with the services that help us run the site and serve you, and only what they need to do the job:",
        {
          list: [
            "Our hosting and email provider (Hostinger), which stores the website and delivers email.",
            "Google (Analytics, Maps) and Microsoft (Clarity) for the tools above.",
            "Cloudflare for spam protection on forms.",
            "WhatsApp (Meta) when you choose to message us there.",
            "Couriers and installation partners, where we need your name, phone number and delivery address to bring your order to you.",
            "Our professional advisers, and authorities if the law requires it.",
          ],
        },
        "Some of these providers process data outside Pakistan. We choose providers that protect it appropriately.",
      ],
    },
    {
      id: "keeping-it",
      heading: "How long we keep it",
      body: [
        "We keep enquiries and quote records for as long as we need them to respond, to deliver and support your order and to keep our business and tax records. After that we delete or anonymise them. Analytics data is kept for the period set in the analytics tool.",
      ],
    },
    {
      id: "security",
      heading: "Keeping it safe",
      body: [
        "Our site is served over HTTPS, forms are checked and rate-limited, and access to the dashboard where enquiries are stored is limited to our team and protected by sign-in. No system is perfectly secure, so please tell us at once if you think your information has been misused.",
      ],
    },
    {
      id: "your-choices",
      heading: "Your choices",
      body: [
        "You can ask us to tell you what we hold about you, to correct it or to delete it, and you can ask us to stop contacting you. Message us using the details below and we will respond within a reasonable time. We may need to keep some records where the law requires.",
      ],
    },
    {
      id: "children",
      heading: "Children",
      body: [
        "This website is for people who build and run businesses. It is not meant for children, and we do not knowingly collect their information.",
      ],
    },
    {
      id: "changes",
      heading: "Changes to this policy",
      body: [
        `When we change this policy we will update the date at the top of the page. This version was last updated on ${LEGAL_UPDATED}.`,
      ],
    },
  ] satisfies LegalSection[],
  contactHeading: "Questions about your information",
  contactLede: "Write to us and a real person will answer.",
};

export const termsCopy = {
  title: ["The terms ", "behind", " our work."] as const,
  lede: "The rules for using this website and for buying equipment or kitchen services from Kitchen Engineering.",
  sections: [
    {
      id: "about",
      heading: "About these terms",
      body: [
        "These terms apply when you use this website and when you request a quote or place an order with Kitchen Engineering. By using the site you agree to them. If you do not agree, please do not use it. Where you sign a written quote or contract with us, that document sits alongside these terms and wins if the two differ.",
      ],
    },
    {
      id: "using-the-site",
      heading: "Using the website",
      body: [
        "You may browse the site and send us enquiries for lawful business purposes. You agree not to:",
        {
          list: [
            "Attempt to break into, disrupt or overload the site or its dashboard.",
            "Send spam, false information or anything unlawful through our forms.",
            "Copy the site's content in bulk, or use automated tools to scrape it.",
          ],
        },
      ],
    },
    {
      id: "catalogue",
      heading: "Catalogue, prices and availability",
      body: [
        "We take care to keep product details accurate, but photographs, specifications, dimensions and power ratings can change, and some images are illustrative. Where we show a price range in rupees (PKR), it is a guide, not an offer. The price that counts is the one in our written quote, which also states how long it stays valid. Prices may change with supplier costs and exchange rates, and stock is not guaranteed until your order is confirmed.",
      ],
    },
    {
      id: "quotes-orders",
      heading: "Quotes and orders",
      body: [
        "Every order for equipment, fabrication or installation starts with a written quote. An order is accepted when we confirm it in writing and receive any advance payment the quote asks for. Custom fabrication and kitchen builds begin once the drawings and scope are approved. Changes to scope after approval may change the price and timeline.",
      ],
    },
    {
      id: "payment",
      heading: "Payment",
      body: [
        "Payment terms, including any advance, stage payments and the balance due on delivery or handover, are set out in your quote. We will tell you which bank accounts or payment methods are ours. Please confirm bank details with us directly before paying, and never trust account details received from anyone else.",
      ],
    },
    {
      id: "delivery",
      heading: "Delivery and installation",
      body: [
        "We deliver across Pakistan. Delivery and installation dates in our quotes are estimates and depend on stock, site readiness, access, utilities and permissions that are your responsibility to arrange. Please inspect goods when they arrive and tell us about any visible damage straight away, ideally on the delivery note and in a message the same day. Risk in the goods passes to you on delivery, and ownership passes once we have received full payment.",
      ],
    },
    {
      id: "warranty-returns",
      heading: "Warranty, repairs and returns",
      body: [
        "Equipment carries the warranty stated in your quote or the manufacturer's terms. Warranty covers faults in materials and workmanship under normal commercial use. It does not cover misuse, lack of cleaning or maintenance, damage from an unsuitable power supply, or repairs by other people. Custom-made and fabricated items are made to your specification and cannot be returned unless faulty. For standard items, returns need our written agreement first.",
      ],
    },
    {
      id: "intellectual-property",
      heading: "Our content and drawings",
      body: [
        "The text, photographs, logos and design of this website belong to Kitchen Engineering or its licensors. Layouts, drawings and designs we prepare for you remain our work until paid for in full, and you may use them for the project they were made for.",
      ],
    },
    {
      id: "liability",
      heading: "Our responsibility",
      body: [
        "We do our work with reasonable care and skill. To the fullest extent the law allows, we are not liable for indirect losses such as lost profit or lost trading time, and our total liability for any order is limited to the amount you paid us for it. Nothing in these terms limits liability that cannot lawfully be limited. The website is provided as it is, and we do not promise it will always be available or error free.",
      ],
    },
    {
      id: "third-party",
      heading: "Links and third-party services",
      body: [
        "The site links to services such as WhatsApp, Google Maps and social platforms. We do not control them and are not responsible for their content or practices.",
      ],
    },
    {
      id: "law",
      heading: "Governing law",
      body: [
        "These terms are governed by the laws of Pakistan. Any dispute that we cannot settle by talking will be heard by the courts of Karachi.",
      ],
    },
    {
      id: "changes",
      heading: "Changes to these terms",
      body: [
        `We may update these terms from time to time. The version on this page applies when you use the site or place an order. This version was last updated on ${LEGAL_UPDATED}.`,
      ],
    },
  ] satisfies LegalSection[],
  contactHeading: "Questions about these terms",
  contactLede: "Ask before you sign. We would rather explain than argue.",
};
