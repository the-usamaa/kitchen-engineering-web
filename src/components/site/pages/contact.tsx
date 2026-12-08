import { MOBILE_ART } from "@/lib/media/mobile-art";
import { env } from "@/config/env";
import { contactCopy, PAGE_IMAGES } from "@/content/pages";
import { getPublicSettings } from "@/db/queries/public/settings";
import { resolveContact } from "@/lib/site/contact";
import { JsonLd } from "../json-ld";
import { Reveal } from "../ui/reveal";
import { WhatsAppLink } from "../ui/whatsapp-link";
import { Headline, PageHero } from "./blocks";
import { heroImage } from "./hero-image";
import { ContactForm } from "./contact-form";
import type { CodedPage, CodedPageProps } from "./types";

const c = contactCopy;

// Coded page: layout and copy live here and in src/content/pages.ts; the dashboard edits
// only URL, status and SEO. Contact details come from Settings.
async function ContactPage({ page, breadcrumbs, jsonLd }: CodedPageProps) {
  const settings = await getPublicSettings();
  const hero = await heroImage(page.featuredImageId, {
    src: PAGE_IMAGES.contactHero,
    alt: c.hero.alt,
  });
  const contact = resolveContact(settings.contact);
  const hours = settings.contact.openingHours?.[0];
  const address = settings.contact.addressLines?.filter(Boolean).join(", ");
  const map = settings.contact.mapEmbedUrl;
  return (
    <main id="main" className="pg">
      <JsonLd nodes={jsonLd} />
      <PageHero
        short
        image={hero.src}
        mobileImage={MOBILE_ART[PAGE_IMAGES.contactHero]}
        alt={hero.alt}
        breadcrumbs={breadcrumbs}
        title={<Headline parts={c.hero.h1} />}
        lede={c.hero.lede}
      />
      <section className="sec pg-silver" style={{ paddingTop: 88 }}>
        <div className="site-wrap pg-contact">
          <Reveal>
            <div>
              <WhatsAppLink
                id="wa-big"
                number={contact.whatsappNumber}
                message={c.talk.whatsapp}
                className="pg-wa on-dark"
              >
                <span className="site-label">{c.talk.tag}</span>
                <h2>{c.talk.heading}</h2>
                <span style={{ color: "var(--grey-300)" }}>{contact.phoneDisplay}</span>
                <br />
                <br />
                <span className="btn btn-primary btn-sm" style={{ pointerEvents: "none" }}>
                  <span className="btn-t" data-t={c.talk.open}>
                    <span>{c.talk.open}</span>
                  </span>
                </span>
              </WhatsAppLink>
            </div>
            <div className="pg-info">
              <div>
                <span className="site-label">Call</span>
                <div>
                  <b>
                    <a href={`tel:${contact.phoneTel}`}>{contact.phoneDisplay}</a>
                  </b>
                  <small>{hours ? `${hours.days}, ${hours.hours}` : c.hours}</small>
                </div>
              </div>
              <div>
                <span className="site-label">Email</span>
                <b>
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </b>
              </div>
              <div>
                <span className="site-label">Visit</span>
                <div>
                  <b>{address ? `${address}, ${contact.location}` : contact.location}</b>
                  <small>{c.visit}</small>
                </div>
              </div>
            </div>
          </Reveal>
          <Reveal>
            <ContactForm
              whatsappNumber={contact.whatsappNumber}
              turnstileSiteKey={env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? null}
            />
          </Reveal>
        </div>
        {map ? (
          <div className="site-wrap">
            <Reveal>
              <iframe
                className="pg-map"
                src={map}
                title="Kitchen Engineering on Google Maps"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </Reveal>
          </div>
        ) : null}
      </section>
    </main>
  );
}

export const contactPage: CodedPage = {
  Page: ContactPage,
  summary: "Contact Kitchen Engineering for commercial kitchen equipment and kitchen builds.",
};
