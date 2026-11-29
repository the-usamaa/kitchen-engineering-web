import Image from "next/image";
import Link from "next/link";

import type { EnquiryService } from "@/config/constants";
import { env } from "@/config/env";
import { BUILD_PATH, codedPagePath } from "@/lib/content/paths";
import { setupCopy } from "@/content/pages";
import {
  SERVICES,
  SERVICE_CARD_IMG,
  SERVICE_VISUALS,
  type ServiceDef,
  type ServiceKey,
} from "@/content/services";
import { getPublicSettings } from "@/db/queries/public/settings";
import { resolveContact } from "@/lib/site/contact";
import { JsonLd } from "../json-ld";
import { Reveal } from "../ui/reveal";
import { BtnLabel, btnClass } from "../ui/site-button";
import { WhatsAppLink } from "../ui/whatsapp-link";
import { ContactForm } from "./contact-form";
import { CtaBand, Headline, Label, PageHero } from "./blocks";
import { heroImage } from "./hero-image";
import type { CodedPage, CodedPageProps } from "./types";

const h2Style = { fontSize: "clamp(30px,3.6vw,54px)" } as const;

/** Public path of a service page, from its default slug (the parent page links the same way). */
export const servicePath = (key: ServiceKey) =>
  codedPagePath(SERVICES[key].pageKey, SERVICES[key].seo.slug);

function relatedLink(key: ServiceDef["related"][number]) {
  return key === "setup"
    ? {
        name: "Commercial kitchen setup",
        card: setupCopy.services.card,
        href: BUILD_PATH,
        img: SERVICE_CARD_IMG.setup,
        alt: "A finished commercial kitchen built by Kitchen Engineering",
      }
    : {
        name: SERVICES[key].name,
        card: SERVICES[key].card,
        href: servicePath(key),
        img: SERVICE_CARD_IMG[key],
        alt: SERVICES[key].alt,
      };
}

/**
 * One template for every service page (docs/superpowers/specs/2026-11-22-service-pages-seo-plan.md):
 * hero, intro, steps, items, proof, FAQs, related services, CTA. Copy lives in
 * src/content/services.ts; the dashboard edits URL, status, images and SEO.
 */
function makeServicePage(def: ServiceDef): CodedPage {
  async function ServicePage({ page, breadcrumbs, jsonLd }: CodedPageProps) {
    const contact = resolveContact((await getPublicSettings()).contact);
    const hero = await heroImage(page.featuredImageId, { src: def.img, alt: def.alt });
    const visuals = SERVICE_VISUALS[def.key];
    const service = {
      "@type": "Service",
      name: def.schema.name,
      serviceType: def.schema.serviceType,
      provider: { "@type": "Organization", name: "Kitchen Engineering" },
      areaServed: { "@type": "Country", name: "Pakistan" },
      url: `${env.NEXT_PUBLIC_SITE_URL}${page.path}`,
    };
    // 3 or 4 columns, whichever leaves the fuller last row (5 -> 3+2, 7 -> 4+3).
    const stepCount = def.steps.items.length;
    const stepsClass = stepCount % 3 === 0 || stepCount === 5 ? "pg-cards c3" : "pg-cards c4";
    const whatsapp = def.cta.whatsapp;

    return (
      <main id="main" className="pg">
        <JsonLd nodes={[...jsonLd, service]} />
        <PageHero
          image={hero.src}
          alt={hero.alt}
          breadcrumbs={breadcrumbs}
          title={<Headline parts={def.h1} />}
          lede={def.lede}
        >
          <div className="pg-row">
            <WhatsAppLink
              id="wa-hero"
              number={contact.whatsappNumber}
              message={whatsapp}
              className={btnClass("primary")}
            >
              <BtnLabel>Get a quote</BtnLabel>
            </WhatsAppLink>
            <Link href="/case-studies" className={btnClass("ghost")}>
              <BtnLabel>See projects</BtnLabel>
            </Link>
          </div>
        </PageHero>

        <section className="sec">
          <div className="site-wrap pg-split">
            <Reveal>
              <figure className="pg-fig pg-fig-tall">
                <i className="mk tl" aria-hidden="true" />
                <Image
                  src={visuals.intro.src}
                  alt={visuals.intro.alt}
                  width={900}
                  height={1200}
                  sizes="(max-width: 900px) 100vw, 44vw"
                />
              </figure>
            </Reveal>
            <Reveal>
              <Label>{def.intro.label}</Label>
              <h2 className="h2" style={h2Style}>
                {def.intro.heading}
              </h2>
              {def.intro.paragraphs.map((p) => (
                <p key={p} className="pg-lede" style={{ marginTop: 0, marginBottom: 20 }}>
                  {p}
                </p>
              ))}
            </Reveal>
          </div>
        </section>

        <section className="sec pg-dark on-dark">
          <div className="site-wrap">
            <Label>{def.steps.label}</Label>
            <h2 className="h2 pg-head" style={h2Style}>
              {def.steps.heading}
            </h2>
            <p className="pg-lede">{def.steps.lede}</p>
            <div className={stepsClass} style={{ marginTop: 48 }}>
              {def.steps.items.map((s, i) => (
                <Reveal key={s.title} className="pg-card">
                  <Label>{String(i + 1).padStart(2, "0")}</Label>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="sec">
          <div className="site-wrap pg-split">
            <Reveal>
              <Label>{def.list.label}</Label>
              <h2 className="h2" style={h2Style}>
                {def.list.heading}
              </h2>
              <p className="pg-lede">{def.list.lede}</p>
              <ul className="pg-list">
                {def.list.items.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </Reveal>
            <Reveal>
              <figure className="pg-fig pg-fig-tall">
                <i className="mk br" aria-hidden="true" />
                <Image
                  src={visuals.detail.src}
                  alt={visuals.detail.alt}
                  width={900}
                  height={1200}
                  sizes="(max-width: 900px) 100vw, 44vw"
                />
              </figure>
            </Reveal>
          </div>
        </section>

        {def.proof && (
          <section className="sec pg-silver">
            <div className="site-wrap">
              <Label>{def.proof.label}</Label>
              <h2 className="h2 pg-head" style={h2Style}>
                {def.proof.heading}
              </h2>
              <p className="pg-lede">{def.proof.text}</p>
              <ul className="pg-list" style={{ marginTop: 24 }}>
                {def.proof.clients.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section className="sec">
          <div className="site-wrap pg-split top">
            <Reveal>
              <Label>Before you ask</Label>
              <h2 className="h2" style={h2Style}>
                {def.faq.heading}
              </h2>
              <div className="pg-row">
                <Link href="/faqs" className={btnClass("ink")}>
                  <BtnLabel>All FAQs</BtnLabel>
                </Link>
              </div>
            </Reveal>
            <Reveal>
              {def.faq.items.map((f) => (
                <details key={f.question} className="pg-details">
                  <summary>{f.question}</summary>
                  <p>{f.answer}</p>
                </details>
              ))}
            </Reveal>
          </div>
        </section>

        <section className="sec pg-silver">
          <div className="site-wrap">
            <Label>Related services</Label>
            <h2 className="h2 pg-head" style={h2Style}>
              Often booked together.
            </h2>
            <div className="pg-cards c3" style={{ marginTop: 48 }}>
              {def.related.map((k, i) => {
                const r = relatedLink(k);
                return (
                  <Reveal key={k} className="pg-card">
                    <Link href={r.href} tabIndex={-1} aria-hidden="true" className="pg-card-img">
                      <Image
                        src={r.img}
                        alt=""
                        width={800}
                        height={600}
                        sizes="(max-width: 900px) 100vw, 33vw"
                      />
                    </Link>
                    <Label>{`KE / ${String(i + 1).padStart(2, "0")}`}</Label>
                    <h3>
                      <Link href={r.href}>{r.name}</Link>
                    </h3>
                    <p>{r.card}</p>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        <section className="sec" id="quote">
          <div className="site-wrap pg-split top">
            <Reveal>
              <Label>Get a quote</Label>
              <h2 className="h2" style={h2Style}>
                Tell us about your {def.quoteName ?? def.name.toLowerCase()} job.
              </h2>
              <p className="pg-lede">
                Share your space, your menu and your timeline. We reply within one working day,
                usually with a few questions and a site visit.
              </p>
            </Reveal>
            <Reveal>
              <ContactForm
                whatsappNumber={contact.whatsappNumber}
                turnstileSiteKey={env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? null}
                service={{
                  name: def.name as EnquiryService,
                  heading: "Request a quote.",
                  lede: `For ${def.quoteName ?? def.name.toLowerCase()}. We reply within one working day.`,
                }}
              />
            </Reveal>
          </div>
        </section>

        <CtaBand
          image={def.img}
          position="60% 28%"
          label="Next step"
          heading={def.cta.heading}
          lede={def.cta.lede}
          whatsappNumber={contact.whatsappNumber}
          whatsappMessage={whatsapp}
          secondary={{ label: "Get a quote", href: "#quote" }}
        />
      </main>
    );
  }

  return {
    Page: ServicePage,
    parentKey: "services",
    summary: def.seo.description,
    faqs: [...def.faq.items],
  };
}

export const coldRoomsPage = makeServicePage(SERVICES.coldroom);
export const posPage = makeServicePage(SERVICES.pos);
export const designPage = makeServicePage(SERVICES.design);
export const fabricationPage = makeServicePage(SERVICES.fabrication);
export const ventilationPage = makeServicePage(SERVICES.ventilation);
export const ductingPage = makeServicePage(SERVICES.ducting);
export const maintenancePage = makeServicePage(SERVICES.maintenance);
