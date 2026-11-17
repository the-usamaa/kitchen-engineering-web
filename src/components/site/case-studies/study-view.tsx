import Image from "next/image";
import Link from "next/link";

import { caseStudyCopy as copy } from "@/content/case-studies";
import { CASE_STUDIES_BASE } from "@/lib/content/paths";
import { ArrowIcon } from "../ui/icons";
import { Reveal } from "../ui/reveal";
import { CaseCta } from "./archive-view";
import { BeforeAfter } from "./before-after";
import { CaseCard, type CaseCardData } from "./case-card";
import { GalleryLightbox } from "./gallery-lightbox";
import { Drift, Figure } from "./story-parts";
import "./case-studies.css";

type Img = { url: string; alt: string };

export type StudyViewProps = {
  title: string;
  homeName: string;
  listName: string;
  industry: string | null;
  location: string | null;
  /** Already formatted, e.g. "March 2026". */
  dateLabel: string | null;
  duration: string | null;
  summary: string | null;
  cover: Img | null;
  figures: { value: string; label: string }[];
  chapters: { line: string; image: Img }[];
  before: Img | null;
  after: Img | null;
  gallery: Img[];
  testimonial: { quote: string; author: string | null; role: string | null } | null;
  /** Sanitized rich text sections, folded under the photos for readers and search. */
  sections: { heading: string; html: string }[];
  related: CaseCardData[];
  whatsapp: { number: string; message: string };
};

/** Title with its last word in crimson (docs/07: one crimson word per headline). */
function Title({ text }: { text: string }) {
  const i = text.lastIndexOf(" ");
  if (i < 0) return <b>{text}</b>;
  return (
    <>
      {text.slice(0, i)} <b>{text.slice(i + 1)}</b>
    </>
  );
}

function chapterLabel(i: number, n: number) {
  const l = copy.study.labels;
  if (n === 1) return l.only;
  return i === 0 ? l.first : i === n - 1 ? l.last : l.middle;
}

function Chapters({ items }: { items: StudyViewProps["chapters"] }) {
  const n = items.length;
  const out: React.ReactNode[] = [];
  let i = 0;
  while (i < n) {
    const pair = i > 0 && i + 1 < n - 1;
    if (pair) {
      const two = [items[i], items[i + 1]];
      out.push(
        <Reveal key={i} className="cs-chap half">
          {two.map((c, k) => (
            <div key={k}>
              <Image
                src={c.image.url}
                alt={c.image.alt}
                fill
                sizes="(max-width: 700px) 100vw, 50vw"
              />
              <div className="t">
                <span className="site-label sq">{chapterLabel(i + k, n)}</span>
                <p>{c.line}</p>
              </div>
            </div>
          ))}
        </Reveal>,
      );
      i += 2;
      continue;
    }
    const c = items[i];
    out.push(
      <Reveal key={i} className="cs-chap">
        <Drift>
          <Image src={c.image.url} alt={c.image.alt} fill sizes="100vw" />
        </Drift>
        <div className="t">
          <span className="site-label sq">{chapterLabel(i, n)}</span>
          <p>{c.line}</p>
        </div>
      </Reveal>,
    );
    i += 1;
  }
  return <div className="cs-chaps">{out}</div>;
}

export function StudyView(p: StudyViewProps) {
  const meta = [p.industry, p.location, p.dateLabel, p.duration].filter(Boolean) as string[];
  return (
    <main id="main" className="cs-page on-dark">
      <article>
        <header className="cs-cover">
          {p.cover && <Image src={p.cover.url} alt={p.cover.alt} fill priority sizes="100vw" />}
          <nav className="crumbs cs-up" aria-label="Breadcrumb">
            <Link href="/">{p.homeName}</Link>
            <span aria-hidden="true">/</span>
            <Link href={CASE_STUDIES_BASE}>{p.listName}</Link>
          </nav>
          <span className="knobs" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <div className="site-wrap">
            <h1 className="cs-h1 cs-up" style={{ "--d": "140ms" } as React.CSSProperties}>
              <Title text={p.title} />
            </h1>
            {meta.length > 0 && (
              <div className="meta cs-up" style={{ "--d": "240ms" } as React.CSSProperties}>
                {meta.map((m) => (
                  <span className="site-label" key={m}>
                    {m}
                  </span>
                ))}
              </div>
            )}
          </div>
          <i className="mk end" />
        </header>

        {(p.summary || p.figures.length > 0) && (
          <section className="cs-intro">
            <div className="site-wrap">
              <div className="grid">
                {p.summary && <Reveal className="big">{p.summary}</Reveal>}
                {p.figures.length > 0 && (
                  <Reveal className="figs" delay={100}>
                    {p.figures.map((f) => (
                      <Figure key={f.label} value={f.value} label={f.label} />
                    ))}
                  </Reveal>
                )}
              </div>
            </div>
          </section>
        )}

        {p.chapters.length > 0 && <Chapters items={p.chapters} />}

        {p.testimonial && (
          <section className="cs-quote">
            <div className="site-wrap">
              <Reveal as="section">
                <blockquote>{p.testimonial.quote}</blockquote>
                {(p.testimonial.author || p.testimonial.role) && (
                  <p className="site-label sq">
                    {[p.testimonial.author, p.testimonial.role].filter(Boolean).join(", ")}
                  </p>
                )}
              </Reveal>
            </div>
          </section>
        )}

        {p.before && p.after && <BeforeAfter before={p.before} after={p.after} />}

        {p.gallery.length > 0 && (
          <section className="cs-gal-sec">
            <div className="site-wrap">
              <GalleryLightbox images={p.gallery} />
            </div>
          </section>
        )}

        {p.sections.length > 0 && (
          <section className="cs-more-sec">
            <div className="site-wrap">
              <details className="cs-more">
                <summary>
                  <span className="site-label sq">{copy.study.more}</span>
                  <span className="pm" aria-hidden="true" />
                </summary>
                <div className="body">
                  {p.sections.map((s) => (
                    <div key={s.heading}>
                      <h2>{s.heading}</h2>
                      <div className="rt" dangerouslySetInnerHTML={{ __html: s.html }} />
                    </div>
                  ))}
                </div>
              </details>
            </div>
          </section>
        )}

        {p.related.length > 0 && (
          <section className="cs-rel" aria-labelledby="rel-h">
            <div className="site-wrap">
              <div className="head">
                <h2 className="h2" id="rel-h">
                  {copy.study.related}
                </h2>
                <Link href={CASE_STUDIES_BASE} className="site-link">
                  {copy.study.allProjects} <ArrowIcon />
                </Link>
              </div>
              <div className="grid3">
                {p.related.slice(0, 3).map((c) => (
                  <CaseCard key={c.href} card={c} sizes="(max-width: 640px) 100vw, 33vw" />
                ))}
              </div>
            </div>
          </section>
        )}

        <CaseCta whatsapp={p.whatsapp} />
      </article>
    </main>
  );
}
