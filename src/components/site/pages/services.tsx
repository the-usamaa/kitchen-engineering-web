import { MOBILE_ART } from "@/lib/media/mobile-art";
import Image from "next/image";
import Link from "next/link";

import { env } from "@/config/env";
import { PAGE_IMAGES, setupCopy } from "@/content/pages";
import { CLIENTS, SERVICES, SERVICE_KEYS, SERVICE_VISUALS, servicesCopy } from "@/content/services";
import { getPublicSettings } from "@/db/queries/public/settings";
import { BUILD_PATH } from "@/lib/content/paths";
import { resolveContact } from "@/lib/site/contact";
import { JsonLd } from "../json-ld";
import { Reveal } from "../ui/reveal";
import { BtnLabel, btnClass } from "../ui/site-button";
import { CtaBand, Headline, Label, PageHero } from "./blocks";
import { heroImage } from "./hero-image";
import { servicePath } from "./service";
import type { CodedPage, CodedPageProps } from "./types";

const c = servicesCopy;
const h2Style = { fontSize: "clamp(30px,3.6vw,54px)" } as const;

const tiles = [
  {
    title: setupCopy.services.name,
    text: c.grid.setupCard,
    img: "/site/tiles/setup.jpg",
    href: BUILD_PATH,
  },
  ...SERVICE_KEYS.map((k) => ({
    title: SERVICES[k].name,
    text: SERVICES[k].card,
    // Portrait pictures in the silver and red mood; the landscape heroes crop badly in 4:5 tiles.
    img: k === "design" ? "/site/tiles/design.jpg" : SERVICE_VISUALS[k].intro.src,
    href: servicePath(k),
  })),
];

async function ServicesPage({ page, breadcrumbs, jsonLd }: CodedPageProps) {
  const contact = resolveContact((await getPublicSettings()).contact);
  const hero = await heroImage(page.featuredImageId, { src: c.hero.img, alt: c.hero.alt });
  const catalogue = {
    "@type": "ItemList",
    name: "Kitchen Engineering services",
    itemListElement: tiles.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.title,
      url: `${env.NEXT_PUBLIC_SITE_URL}${t.href}`,
    })),
  };

  return (
    <main id="main" className="pg">
      <JsonLd nodes={[...jsonLd, catalogue]} />
      <PageHero
        image={hero.src}
        mobileImage={MOBILE_ART[PAGE_IMAGES.servicesHero]}
        alt={hero.alt}
        breadcrumbs={breadcrumbs}
        title={<Headline parts={c.hero.h1} />}
        lede={c.hero.lede}
      >
        <div className="pg-row">
          <Link href="#services" className={btnClass("primary")}>
            <BtnLabel>See our services</BtnLabel>
          </Link>
          <Link href="/contact" className={btnClass("ghost")}>
            <BtnLabel>Get a quote</BtnLabel>
          </Link>
        </div>
      </PageHero>

      <section className="sec">
        <div className="site-wrap pg-split top">
          <Reveal>
            <Label>{c.intro.label}</Label>
            <h2 className="h2" style={h2Style}>
              {c.intro.heading}
            </h2>
          </Reveal>
          <Reveal>
            {c.intro.paragraphs.map((p) => (
              <p key={p} className="pg-lede" style={{ marginTop: 0, marginBottom: 20 }}>
                {p}
              </p>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="sec pg-silver" id="services">
        <div className="site-wrap">
          <Label>{c.grid.label}</Label>
          <h2 className="h2 pg-head" style={h2Style}>
            {c.grid.heading}
          </h2>
          <p className="pg-lede">{c.grid.lede}</p>
          <div className="pg-cards c4" style={{ marginTop: 48 }}>
            {tiles.map((t, i) => (
              <Reveal key={t.href} className="pg-tile-wrap">
                <Link href={t.href} className="pg-tile">
                  <Image
                    src={t.img}
                    alt=""
                    fill
                    sizes="(max-width: 620px) 100vw, (max-width: 900px) 50vw, 33vw"
                  />
                  <div>
                    <span className="site-label">KE / {String(i + 1).padStart(2, "0")}</span>
                    <h3>{t.title}</h3>
                    <p>{t.text}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="sec pg-dark on-dark">
        <div className="site-wrap">
          <Label>{c.trust.label}</Label>
          <h2 className="h2 pg-head" style={h2Style}>
            {c.trust.heading}
          </h2>
          <div className="pg-cards c3" style={{ marginTop: 48 }}>
            {c.trust.facts.map((f) => (
              <Reveal key={f.label} className="pg-card">
                <h3 style={{ fontSize: "clamp(40px,5vw,72px)", lineHeight: 1 }}>{f.value}</h3>
                <p>{f.label}</p>
              </Reveal>
            ))}
          </div>
          <p className="pg-lede" style={{ marginTop: 40 }}>
            {c.trust.note}
          </p>
          <p className="site-label" style={{ marginTop: 32 }}>
            {c.trust.clientsLabel}
          </p>
          <ul className="pg-list cols" style={{ marginTop: 16 }}>
            {CLIENTS.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sec">
        <div className="site-wrap pg-split top">
          <Reveal>
            <Label>{c.faq.label}</Label>
            <h2 className="h2" style={h2Style}>
              {c.faq.heading}
            </h2>
            <div className="pg-row">
              <Link href="/faqs" className={btnClass("ink")}>
                <BtnLabel>All FAQs</BtnLabel>
              </Link>
            </div>
          </Reveal>
          <Reveal>
            {c.faq.items.map((f) => (
              <details key={f.question} className="pg-details">
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </Reveal>
        </div>
      </section>

      <CtaBand
        image={c.cta.img}
        label={c.cta.label}
        heading={c.cta.heading}
        lede={c.cta.lede}
        whatsappNumber={contact.whatsappNumber}
        whatsappMessage={c.cta.whatsapp}
        secondary={{ label: "Send an enquiry", href: "/contact" }}
      />
    </main>
  );
}

export const servicesPage: CodedPage = {
  Page: ServicesPage,
  summary: c.seo.description,
  faqs: [...c.faq.items],
};
