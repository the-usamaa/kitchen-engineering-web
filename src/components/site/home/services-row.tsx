import Link from "next/link";

import { ArrowIcon } from "../ui/icons";
import { Reveal } from "../ui/reveal";

export type ServiceLink = { name: string; d: string; href: string };

/** The services on one row of tiles, each linking to its page. Reuses the industries grid. */
export function ServicesRow({
  label,
  heading,
  lede,
  allLabel,
  allHref,
  items,
}: {
  label: string;
  heading: string;
  lede: string;
  allLabel: string;
  allHref: string;
  items: readonly ServiceLink[];
}) {
  return (
    <section className="sec" aria-labelledby="svc-h">
      <div className="site-wrap">
        <Reveal className="sec-head">
          <div>
            <span className="site-label">{label}</span>
            <h2 className="h2" id="svc-h">
              {heading}
            </h2>
            <p className="pg-lede">{lede}</p>
          </div>
          <Link href={allHref} className="site-link">
            {allLabel} <ArrowIcon />
          </Link>
        </Reveal>
        <Reveal as="ol" className="ind-grid fire-grid svc-grid">
          {items.map((it, i) => (
            <li key={it.href} style={{ display: "contents" }}>
              <Link href={it.href} className="ind fire">
                <span className="n">{String(i + 1).padStart(2, "0")}</span>
                <span className="flame" aria-hidden="true" />
                <span className="go" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span>
                  <h3>{it.name}</h3>
                  <p>{it.d}</p>
                </span>
              </Link>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
