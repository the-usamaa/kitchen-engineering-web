import Image from "next/image";
import Link from "next/link";

import { caseStudyCopy as copy } from "@/content/case-studies";
import { CASE_STUDIES_BASE } from "@/lib/content/paths";
import type { VideoSource } from "@/lib/content/video";
import { ArrowIcon } from "../ui/icons";
import { Reveal } from "../ui/reveal";
import { CaseCta } from "./archive-view";
import { BeforeAfter } from "./before-after";
import { CaseCard, type CaseCardData } from "./case-card";
import { TestimonialVideo } from "./testimonial-video";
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
  chapters: { line: string; heading: string | null; html: string; image: Img | null }[];
  before: Img | null;
  after: Img | null;
  gallery: Img[];
  testimonial: {
    quote: string;
    author: string | null;
    role: string | null;
    video: VideoSource | null;
    image: Img | null;
  } | null;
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

type Chapter = {
  line: string;
  heading: string | null;
  html: string;
  image: Img | null;
  label: string;
};

/** Text and photo side by side, alternating; a chapter whose photo is already on the page is a statement row. */
function Chapters({ items }: { items: Chapter[] }) {
  let side = 0;
  return (
    <section className="cs-chaps">
      <div className="site-wrap">
        {items.map((c, i) => {
          const text = (
            <div className="t">
              <span className="site-label sq">{c.label}</span>
              <h2>{c.heading || c.line}</h2>
              {c.heading && <p className="lede">{c.line}</p>}
              {c.html && <div className="rt" dangerouslySetInnerHTML={{ __html: c.html }} />}
            </div>
          );
          if (!c.image) {
            return (
              <Reveal key={i} className="cs-row solo">
                {text}
              </Reveal>
            );
          }
          const flip = side++ % 2 === 1;
          return (
            <Reveal key={i} className={flip ? "cs-row flip" : "cs-row"}>
              <div className="ph">
                <Drift>
                  <Image
                    src={c.image.url}
                    alt={c.image.alt}
                    fill
                    sizes="(max-width: 900px) 100vw, 58vw"
                  />
                </Drift>
              </div>
              {text}
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

export function StudyView(p: StudyViewProps) {
  // Every photo appears once: cover, then the before/after pair, then story rows, then the gallery.
  const seen = new Set<string>();
  const take = (img: Img | null) => {
    if (!img || seen.has(img.url)) return null;
    seen.add(img.url);
    return img;
  };
  take(p.cover);
  const pair =
    p.before && p.after && p.before.url !== p.after.url
      ? { before: p.before, after: p.after }
      : null;
  if (pair) {
    take(pair.before);
    take(pair.after);
  }
  const chapters: Chapter[] = p.chapters.map((c, i) => ({
    line: c.line,
    heading: c.heading,
    html: c.html,
    image: take(c.image),
    label: chapterLabel(i, p.chapters.length),
  }));
  const gallery = p.gallery.filter((g) => take(g));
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

        {chapters.length > 0 && <Chapters items={chapters} />}

        {p.testimonial && (
          <section className="cs-quote" aria-label={copy.study.testimonial.heading}>
            <div className="site-wrap">
              <Reveal className={p.testimonial.video ? "cs-q has-video" : "cs-q"}>
                {p.testimonial.video && (
                  <TestimonialVideo
                    source={p.testimonial.video}
                    poster={p.testimonial.image}
                    title={`${copy.study.testimonial.videoTitle} ${p.title}`}
                    playLabel={copy.study.testimonial.play}
                  />
                )}
                <figure>
                  <span className="site-label sq">{copy.study.testimonial.heading}</span>
                  <blockquote>{p.testimonial.quote}</blockquote>
                  {(p.testimonial.author || p.testimonial.role) && (
                    <figcaption>
                      {!p.testimonial.video && p.testimonial.image && (
                        <Image
                          src={p.testimonial.image.url}
                          alt={p.testimonial.image.alt}
                          width={64}
                          height={64}
                        />
                      )}
                      <span className="site-label">
                        {[p.testimonial.author, p.testimonial.role].filter(Boolean).join(", ")}
                      </span>
                    </figcaption>
                  )}
                </figure>
              </Reveal>
            </div>
          </section>
        )}

        {pair && <BeforeAfter before={pair.before} after={pair.after} />}

        {gallery.length > 0 && (
          <section className="cs-gal-sec">
            <div className="site-wrap">
              <div className="ke-viewer cs-viewer" data-ke-auto="4500">
                {gallery.map((g, i) => (
                  <Image
                    key={g.url}
                    src={g.url}
                    alt={g.alt}
                    fill
                    sizes="(max-width: 1400px) 100vw, 1400px"
                    priority={i === 0}
                  />
                ))}
              </div>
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
