import { MOBILE_ART } from "@/lib/media/mobile-art";
import Image from "next/image";
import Link from "next/link";

import { env } from "@/config/env";
import { PAGE_IMAGES, PROCESS, setupCopy } from "@/content/pages";
import { getPublicSettings } from "@/db/queries/public/settings";
import { resolveContact } from "@/lib/site/contact";
import { JsonLd } from "../json-ld";
import { Reveal } from "../ui/reveal";
import { BtnLabel, btnClass } from "../ui/site-button";
import { CtaBand, Headline, Label, MarkedFigure, PageHero, Steps } from "./blocks";
import { SERVICES, SERVICE_KEYS } from "@/content/services";
import { heroImage } from "./hero-image";
import { KitchenBrief } from "./kitchen-brief";
import { servicePath } from "./service";
import type { CodedPage, CodedPageProps } from "./types";

const c = setupCopy;
const h2Style = { fontSize: "clamp(30px,3.6vw,54px)" } as const;

// Coded page: layout and copy live here and in src/content/pages.ts; the dashboard edits
// only URL, status and SEO.
async function B2bPage({ page, breadcrumbs, jsonLd }: CodedPageProps) {
  const contact = resolveContact((await getPublicSettings()).contact);
  const hero = await heroImage(page.featuredImageId, { src: PAGE_IMAGES.b2bHero, alt: c.hero.alt });
  const service = {
    "@type": "Service",
    name: "Commercial kitchen setup",
    serviceType: "Commercial kitchen design, fabrication, equipment supply and installation",
    areaServed: { "@type": "Country", name: "Pakistan" },
    url: `${env.NEXT_PUBLIC_SITE_URL}${page.path}`,
  };
  return (
    <main id="main" className="pg">
      <JsonLd nodes={[...jsonLd, service]} />
      <PageHero
        image={hero.src}
        mobileImage={MOBILE_ART[PAGE_IMAGES.b2bHero]}
        alt={hero.alt}
        breadcrumbs={breadcrumbs}
        title={<Headline parts={c.hero.h1} />}
        lede={c.hero.lede}
      >
        <div className="pg-row">
          <Link href="#brief" className={btnClass("primary")}>
            <BtnLabel>Start your brief</BtnLabel>
          </Link>
          <Link href="#process" className={btnClass("ghost")}>
            <BtnLabel>See how it works</BtnLabel>
          </Link>
        </div>
      </PageHero>

      <section className="sec">
        <div className="site-wrap">
          <Label>{c.who.label}</Label>
          <h2 className="h2 pg-head" style={h2Style}>
            {c.who.heading}
          </h2>
          <p className="pg-lede">{c.who.lede}</p>
          <div className="pg-cards c4">
            {c.who.tiles.map((t, i) => (
              <Reveal key={t.title} className="pg-tile">
                <Image
                  src={t.img}
                  alt=""
                  fill
                  sizes="(max-width: 620px) 100vw, (max-width: 900px) 50vw, 25vw"
                />
                <div>
                  <span className="site-label">KE / {String(i + 1).padStart(2, "0")}</span>
                  <h3>{t.title}</h3>
                  <p>{t.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="pg-lede" style={{ marginTop: 28 }}>
            {c.who.note}
          </p>
        </div>
      </section>

      <section className="sec pg-dark on-dark" id="process">
        <div className="site-wrap">
          <Label>{c.process.label}</Label>
          <h2 className="h2 pg-head" style={h2Style}>
            {c.process.heading}
          </h2>
          <p className="pg-lede">{c.process.lede}</p>
          <Steps items={PROCESS} />
          <div className="pg-cards c3" style={{ marginTop: 72 }}>
            {c.process.photos.map((p) => (
              <Reveal key={p.caption}>
                <figure className="pg-fig">
                  <Image
                    src={p.img}
                    alt={p.alt}
                    width={1400}
                    height={782}
                    sizes="(max-width: 620px) 100vw, 33vw"
                  />
                  <figcaption>{p.caption}</figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="site-wrap pg-split">
          <Reveal>
            <Label>{c.included.label}</Label>
            <h2 className="h2" style={h2Style}>
              {c.included.heading}
            </h2>
            <p className="pg-lede">{c.included.lede}</p>
            <ul className="pg-list">
              {c.included.items.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </Reveal>
          <div>
            <MarkedFigure
              src={c.included.img}
              alt={c.included.alt}
              caption={c.included.caption}
              sizes="(max-width: 900px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>

      <section className="sec" aria-label={c.compare.caption}>
        <div className="site-wrap">
          <div
            className="ke-compare pg-compare"
            data-ke-in
            data-ke-before={c.compare.before}
            data-ke-after={c.compare.after}
          >
            <Image
              src={c.compare.afterImg}
              alt={c.compare.afterAlt}
              fill
              sizes="(max-width: 1600px) 100vw, 1600px"
            />
            <Image
              src={c.compare.beforeImg}
              alt={c.compare.beforeAlt}
              fill
              sizes="(max-width: 1600px) 100vw, 1600px"
            />
          </div>
          <p className="pg-muted" style={{ marginTop: 14 }}>
            {c.compare.caption}
          </p>
        </div>
      </section>

      <section className="sec pg-silver" id="brief">
        <div className="site-wrap pg-split top">
          <Reveal>
            <Label>{c.brief.label}</Label>
            <h2 className="h2" style={h2Style}>
              {c.brief.heading}
            </h2>
            <p className="pg-lede">{c.brief.lede}</p>
            <p className="site-label" style={{ marginTop: 36 }}>
              {c.brief.reply}
            </p>
          </Reveal>
          <Reveal>
            <KitchenBrief
              whatsappNumber={contact.whatsappNumber}
              turnstileSiteKey={env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? null}
            />
          </Reveal>
        </div>
      </section>

      <section className="sec">
        <div className="site-wrap">
          <Label>Services in this build</Label>
          <h2 className="h2 pg-head" style={h2Style}>
            Each part, in detail.
          </h2>
          <p className="pg-lede">
            A full build brings these together. You can also hire us for any one of them.
          </p>
          <div className="pg-cards c4" style={{ marginTop: 48 }}>
            {SERVICE_KEYS.map((k, i) => (
              <Reveal key={k} className="pg-card">
                <Label>{`KE / ${String(i + 1).padStart(2, "0")}`}</Label>
                <h3>
                  <Link href={servicePath(k)}>{SERVICES[k].name}</Link>
                </h3>
                <p>{SERVICES[k].card}</p>
              </Reveal>
            ))}
          </div>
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

export const b2bPage: CodedPage = {
  Page: B2bPage,
  parentKey: "services",
  summary:
    "Commercial kitchen design, fabrication, equipment supply and installation in Karachi and across Pakistan.",
  faqs: [...setupCopy.faq.items],
};
