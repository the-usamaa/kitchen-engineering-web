import Link from "next/link";

import { blogCopy as copy } from "@/content/blog";
import { BLOG_BASE } from "@/lib/content/paths";
import { Reveal } from "../ui/reveal";
import { btnClass, BtnLabel } from "../ui/site-button";
import { WhatsAppLink } from "../ui/whatsapp-link";
import { BlogCard, type BlogCardData } from "./blog-card";
import "../case-studies/case-studies.css";
import "./blog.css";

const href = (category: string | null, page = 1) => {
  const q = new URLSearchParams();
  if (category) q.set("category", category);
  if (page > 1) q.set("page", String(page));
  const s = q.toString();
  return s ? `${BLOG_BASE}?${s}` : BLOG_BASE;
};

export function BlogCta({ whatsapp }: { whatsapp: { number: string; message: string } }) {
  const [lead, word, stop] = copy.cta.heading;
  return (
    <section className="cs-cta bl-cta" id="wa-big">
      <div className="site-wrap">
        <Reveal className="box">
          <div>
            <h2 className="h2">
              {lead} <b>{word}</b>
              {stop}
            </h2>
            <p className="bl-cta-lede">{copy.cta.lede}</p>
          </div>
          <WhatsAppLink
            number={whatsapp.number}
            message={whatsapp.message}
            className={btnClass("primary")}
          >
            <BtnLabel>{copy.cta.button}</BtnLabel>
          </WhatsAppLink>
        </Reveal>
      </div>
    </section>
  );
}

export function BlogArchiveView({
  cards,
  total,
  categories,
  active,
  page,
  pageCount,
  whatsapp,
}: {
  cards: BlogCardData[];
  total: number;
  categories: string[];
  active: string | null;
  page: number;
  pageCount: number;
  whatsapp: { number: string; message: string };
}) {
  const a = copy.archive;
  const [lead, word, stop] = a.heading;
  // The first post leads as a wide card on the unfiltered first page.
  const showLead = page === 1 && !active && cards.length > 2;
  const rest = showLead ? cards.slice(1) : cards;
  return (
    <main id="main" className="cs-page bl-page on-dark">
      <section className="cs-hero cs-a-hero bl-a-hero">
        <div className="glow" />
        <div className="dots" />
        <div className="site-wrap">
          <span className="site-label sq cs-up">{a.label}</span>
          <div className="row">
            <div>
              <h1 className="cs-h1 cs-up" style={{ "--d": "80ms" } as React.CSSProperties}>
                {lead} <b>{word}</b>
                {stop}
              </h1>
              <p className="bl-lede cs-up" style={{ "--d": "160ms" } as React.CSSProperties}>
                {a.lede}
              </p>
            </div>
            <p className="count cs-up" style={{ "--d": "200ms" } as React.CSSProperties}>
              {String(total).padStart(2, "0")}
              <small>{total === 1 ? a.count.one : a.count.many}</small>
            </p>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <div className="cs-filters">
          <nav className="site-wrap" aria-label={a.filterLabel}>
            <ul className="chips">
              {[null, ...categories].map((name) => (
                <li key={name ?? "all"}>
                  <Link
                    href={href(name)}
                    className="chip"
                    aria-current={name === active ? "true" : undefined}
                    scroll={false}
                  >
                    {name ?? a.all}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}

      <section className="bl-list" aria-label={a.label}>
        <div className="site-wrap">
          <h2 className="cs-sr">{a.label}</h2>
          {cards.length === 0 ? (
            <p className="cs-empty">{a.empty}</p>
          ) : (
            <>
              {showLead && (
                <BlogCard card={cards[0]} lead sizes="(max-width: 900px) 100vw, 60vw" priority />
              )}
              <div className={rest.length === 4 ? "bl-grid quad" : "bl-grid"}>
                {rest.map((card, i) => (
                  <BlogCard
                    key={card.href}
                    card={card}
                    sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw"
                    priority={!showLead && i < 3}
                  />
                ))}
              </div>
            </>
          )}
          {pageCount > 1 && (
            <nav className="cs-pager" aria-label="Pages">
              {page > 1 ? (
                <Link href={href(active, page - 1)} rel="prev" className="site-link">
                  {a.prev}
                </Link>
              ) : (
                <span />
              )}
              {page < pageCount && (
                <Link href={href(active, page + 1)} rel="next" className="site-link">
                  {a.next}
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>

      <BlogCta whatsapp={whatsapp} />
    </main>
  );
}
