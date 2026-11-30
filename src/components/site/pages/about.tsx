import { MOBILE_ART } from "@/lib/media/mobile-art";
import Image from "next/image";
import Link from "next/link";

import { PAGE_IMAGES, PROCESS, aboutCopy } from "@/content/pages";
import { clientLogos } from "@/content/home";
import { getPublicSettings } from "@/db/queries/public/settings";
import { resolveContact } from "@/lib/site/contact";
import { ProjectsIndex } from "../home/projects-index";
import "../home/home.css";
import { SERVICES, SERVICE_CARD_IMG } from "@/content/services";
import { BUILD_PATH } from "@/lib/content/paths";
import { servicePath } from "./service";
import { JsonLd } from "../json-ld";
import { Reveal } from "../ui/reveal";
import { BtnLabel, btnClass } from "../ui/site-button";
import { heroImage } from "./hero-image";
import { CtaBand, Headline, Label, MarkedFigure, PageHero, Steps } from "./blocks";
import type { CodedPage, CodedPageProps } from "./types";

const c = aboutCopy;

// Coded page: layout and copy live here and in src/content/pages.ts; the dashboard edits
// only URL, status and SEO.
async function AboutPage({ page, breadcrumbs, jsonLd }: CodedPageProps) {
  const contact = resolveContact((await getPublicSettings()).contact);
  const hero = await heroImage(page.featuredImageId, {
    src: PAGE_IMAGES.aboutHero,
    alt: c.hero.alt,
  });
  return (
    <main id="main" className="pg">
      <JsonLd nodes={jsonLd} />
      <PageHero
        image={hero.src}
        mobileImage={MOBILE_ART[PAGE_IMAGES.aboutHero]}
        alt={hero.alt}
        breadcrumbs={breadcrumbs}
        title={<Headline parts={c.hero.h1} />}
        lede={c.hero.lede}
      >
        <div className="pg-row">
          <Link href={BUILD_PATH} className={btnClass("primary")}>
            <BtnLabel>Commercial kitchen setup</BtnLabel>
          </Link>
          <Link href="/contact" className={btnClass("ghost")}>
            <BtnLabel>Talk to us</BtnLabel>
          </Link>
        </div>
      </PageHero>

      <section className="sec">
        <div className="site-wrap">
          <div className="ke-framed" data-ke-in>
            <p className="pg-statement">
              {c.statement[0]}
              <b>{c.statement[1]}</b>
              {c.statement[2]}
            </p>
          </div>
        </div>
      </section>

      <section className="sec pg-silver">
        <div className="site-wrap pg-split">
          <div>
            <MarkedFigure
              src={c.story.img}
              alt={c.story.alt}
              caption={c.story.caption}
              sizes="(max-width: 900px) 100vw, 50vw"
            />
          </div>
          <Reveal>
            <Label>{c.story.label}</Label>
            <h2 className="h2" style={{ fontSize: "clamp(30px,3.6vw,54px)" }}>
              {c.story.heading}
            </h2>
            <p className="pg-lede">{c.story.p1}</p>
            <p className="pg-lede" style={{ marginTop: 18 }}>
              {c.story.p2}
            </p>
          </Reveal>
        </div>
      </section>

      <section className="sec">
        <div className="site-wrap">
          <Label>{c.jobs.label}</Label>
          <h2 className="h2 pg-head" style={{ fontSize: "clamp(30px,3.6vw,54px)" }}>
            {c.jobs.heading}
          </h2>
          <div className="pg-rows">
            {c.jobs.items.map((j, i) => (
              <Reveal key={j.title} className="pg-rowi">
                <span className="site-label">KE / {String(i + 1).padStart(2, "0")}</span>
                <h3>{j.title}</h3>
                <p>{j.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="sec pg-silver">
        <div className="site-wrap">
          <Label>{c.servicesLinks.label}</Label>
          <h2 className="h2 pg-head" style={{ fontSize: "clamp(30px,3.6vw,54px)" }}>
            {c.servicesLinks.heading}
          </h2>
          <ProjectsIndex
            bare
            items={c.servicesLinks.items.map((s) => {
              const def = Object.values(SERVICES).find((d) => s.href === servicePath(d.key));
              return {
                title: s.name,
                href: s.href,
                image: SERVICE_CARD_IMG[def?.key ?? "setup"],
                alt: def?.alt ?? "A finished commercial kitchen built by Kitchen Engineering",
                meta: "",
              };
            })}
          />
        </div>
      </section>

      <section className="sec pg-dark on-dark">
        <div className="site-wrap">
          <Label>{c.process.label}</Label>
          <h2 className="h2 pg-head" style={{ fontSize: "clamp(30px,3.6vw,54px)" }}>
            {c.process.heading}
          </h2>
          <Steps items={PROCESS} />
        </div>
      </section>

      {c.crew.show && (
        <section className="sec">
          <div className="site-wrap">
            <Label>{c.crew.label}</Label>
            <h2 className="h2 pg-head" style={{ fontSize: "clamp(30px,3.6vw,54px)" }}>
              {c.crew.heading}
            </h2>
            <p className="pg-lede">{c.crew.lede}</p>
            <div className="pg-cards c3">
              {c.crew.people.map((p) => (
                <Reveal key={p.role}>
                  <figure className="pg-fig">
                    <Image
                      src={p.img}
                      alt={p.alt}
                      width={900}
                      height={1200}
                      sizes="(max-width: 620px) 100vw, 33vw"
                    />
                    <figcaption>{p.role}</figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="sec pg-silver">
        <div className="site-wrap">
          <Label>{c.principles.label}</Label>
          <h2 className="h2 pg-head" style={{ fontSize: "clamp(30px,3.6vw,54px)" }}>
            {c.principles.heading}
          </h2>
          <div className="pg-cards">
            {c.principles.items.map((p, i) => (
              <Reveal key={p.title} className="pg-card">
                <span className="site-label">{String(i + 1).padStart(2, "0")}</span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="site-wrap">
          {c.kitchens.show && (
            <>
              <Label>{c.kitchens.label}</Label>
              <h2 className="h2 pg-head" style={{ fontSize: "clamp(30px,3.6vw,54px)" }}>
                {c.kitchens.heading}
              </h2>
              <div className="pg-cards c4">
                {c.kitchens.tiles.map((t) => (
                  <Reveal key={t.title} className="pg-tile">
                    <Image
                      src={t.img}
                      alt=""
                      fill
                      sizes="(max-width: 620px) 100vw, (max-width: 900px) 50vw, 25vw"
                    />
                    <div>
                      <span className="site-label">{t.tag}</span>
                      <h3>{t.title}</h3>
                    </div>
                  </Reveal>
                ))}
              </div>
            </>
          )}
          <p className="site-label" style={{ margin: "56px 0 26px" }}>
            {c.kitchens.clientsLabel}
          </p>
          <ul className="pg-logos">
            {clientLogos.map((l) => (
              <li key={l.name}>
                <Image src={l.src} alt={l.name} width={160} height={68} unoptimized />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand
        image={c.cta.img}
        position="75% 40%"
        label={c.cta.label}
        heading={c.cta.heading}
        lede={c.cta.lede}
        whatsappNumber={contact.whatsappNumber}
        whatsappMessage={c.cta.whatsapp}
        secondary={{ label: "Commercial kitchen setup", href: BUILD_PATH }}
      />
    </main>
  );
}

export const aboutPage: CodedPage = {
  Page: AboutPage,
  summary:
    "About Kitchen Engineering, a commercial kitchen equipment supplier and builder in Karachi.",
};
