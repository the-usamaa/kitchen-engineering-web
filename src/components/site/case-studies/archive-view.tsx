import Link from "next/link";

import { caseStudyCopy as copy } from "@/content/case-studies";
import { CASE_STUDIES_BASE } from "@/lib/content/paths";
import { Reveal } from "../ui/reveal";
import { btnClass, BtnLabel } from "../ui/site-button";
import { WhatsAppLink } from "../ui/whatsapp-link";
import { CaseCard, type CaseCardData } from "./case-card";
import "./case-studies.css";

const SPANS = [8, 4, 4, 8, 6, 6, 12]; // wide/narrow rhythm; every row sums to 12

/** Wide/narrow rhythm, closing the last row so the grid never ends with a gap. */
export function layoutSpans(count: number): number[] {
  const spans: number[] = [];
  let row = 0;
  for (let i = 0; i < count; i++) {
    const span = SPANS[i % SPANS.length];
    if (row + span > 12) row = 0;
    row += span;
    spans.push(span);
  }
  if (count > 0 && row < 12) spans[count - 1] += 12 - row;
  return spans;
}

const href = (industry: string | null, page = 1) => {
  const q = new URLSearchParams();
  if (industry) q.set("industry", industry);
  if (page > 1) q.set("page", String(page));
  const s = q.toString();
  return s ? `${CASE_STUDIES_BASE}?${s}` : CASE_STUDIES_BASE;
};

export function ArchiveView({
  cards,
  total,
  industries,
  active,
  page,
  pageCount,
  whatsapp,
}: {
  cards: CaseCardData[];
  total: number;
  industries: string[];
  active: string | null;
  page: number;
  pageCount: number;
  whatsapp: { number: string; message: string };
}) {
  const a = copy.archive;
  const spans = layoutSpans(cards.length);
  const [lead, word, stop] = a.heading;
  return (
    <main id="main" className="cs-page on-dark">
      <section className="cs-hero cs-a-hero">
        <div className="glow" />
        <div className="dots" />
        <div className="site-wrap">
          <span className="site-label sq cs-up">{a.label}</span>
          <div className="row">
            <h1 className="cs-h1 cs-up" style={{ "--d": "80ms" } as React.CSSProperties}>
              {lead} <b>{word}</b>
              {stop}
            </h1>
            <p className="count cs-up" style={{ "--d": "160ms" } as React.CSSProperties}>
              {String(total).padStart(2, "0")}
              <small>{total === 1 ? a.count.one : a.count.many}</small>
            </p>
          </div>
        </div>
      </section>

      {industries.length > 0 && (
        <div className="cs-filters">
          <nav className="site-wrap" aria-label={a.filterLabel}>
            <ul className="chips">
              {[null, ...industries].map((name) => (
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

      <section className="cs-list" aria-label={a.label}>
        <div className="site-wrap">
          <h2 className="cs-sr">{a.label}</h2>
          {cards.length === 0 ? (
            <p className="cs-empty">{a.empty}</p>
          ) : (
            <div className="cs-grid">
              {cards.map((card, i) => (
                <CaseCard
                  key={card.href}
                  card={card}
                  index={(page - 1) * 24 + i}
                  span={spans[i]}
                  tall={spans[i] === 12}
                  priority={i < 2}
                  sizes={
                    spans[i] >= 8 || spans[i] === 12
                      ? "(max-width: 640px) 100vw, 66vw"
                      : "(max-width: 640px) 100vw, 50vw"
                  }
                />
              ))}
            </div>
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

      <CaseCta whatsapp={whatsapp} />
    </main>
  );
}

export function CaseCta({ whatsapp }: { whatsapp: { number: string; message: string } }) {
  const [lead, word, stop] = copy.cta.heading;
  return (
    <section className="cs-cta" id="wa-big">
      <div className="site-wrap">
        <Reveal className="box">
          <h2 className="h2">
            {lead} <b>{word}</b>
            {stop}
          </h2>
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
