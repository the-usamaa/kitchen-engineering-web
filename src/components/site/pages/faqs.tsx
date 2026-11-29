import { MOBILE_ART } from "@/lib/media/mobile-art";
import { FAQS } from "@/content/faqs";
import { PAGE_IMAGES } from "@/content/pages";
import { getPublicSettings } from "@/db/queries/public/settings";
import { resolveContact } from "@/lib/site/contact";
import { JsonLd } from "../json-ld";
import { CtaBand, Headline, PageHero } from "./blocks";
import { heroImage } from "./hero-image";
import { FaqBrowser } from "./faq-browser";
import type { CodedPage, CodedPageProps } from "./types";

// Coded page: layout and copy live here; the dashboard edits only URL, status and SEO.
async function FaqsPage({ page, breadcrumbs, jsonLd }: CodedPageProps) {
  const contact = resolveContact((await getPublicSettings()).contact);
  const hero = await heroImage(page.featuredImageId, {
    src: PAGE_IMAGES.faqHero,
    alt: "A blue gas burner flame glowing against a dark background",
  });
  return (
    <main id="main" className="pg">
      <JsonLd nodes={jsonLd} />
      <PageHero
        short
        image={hero.src}
        mobileImage={MOBILE_ART[PAGE_IMAGES.faqHero]}
        alt={hero.alt}
        breadcrumbs={breadcrumbs}
        title={<Headline parts={["Questions, ", "answered", "."]} />}
        lede="What owners ask us most, in plain words. Can't find yours? Message us."
      />
      <section className="sec" style={{ paddingTop: 72 }}>
        <div className="site-wrap">
          <FaqBrowser faqs={FAQS} />
        </div>
      </section>
      <CtaBand
        image={PAGE_IMAGES.aboutHero}
        label="Still not sure?"
        heading="Ask us directly."
        lede="Message us. A real person answers, usually the same working day."
        whatsappNumber={contact.whatsappNumber}
        whatsappMessage="Hi KE, I have a question that isn't on your FAQs page."
        secondary={{ label: "Send an enquiry", href: "/contact" }}
      />
    </main>
  );
}

export const faqsPage: CodedPage = {
  Page: FaqsPage,
  summary: "Answers about Kitchen Engineering's equipment, kitchen builds, pricing and delivery.",
  faqs: FAQS,
};
