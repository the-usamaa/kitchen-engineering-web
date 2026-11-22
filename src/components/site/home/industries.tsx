import Link from "next/link";

import { ArrowIcon } from "../ui/icons";
import { Reveal } from "../ui/reveal";

export type Industry = { name: string; industry: string; d: string };

/** Industries we serve; each tile opens the projects archive filtered to that industry. */
export function Industries({
  label,
  heading,
  allLabel,
  allHref,
  items,
}: {
  label: string;
  heading: string;
  allLabel: string;
  allHref: string;
  items: readonly Industry[];
}) {
  return (
    <section className="sec" aria-labelledby="ind-h">
      <div className="site-wrap">
        <Reveal className="sec-head">
          <div>
            <span className="site-label">{label}</span>
            <h2 className="h2" id="ind-h">
              {heading}
            </h2>
          </div>
          <Link href={allHref} className="site-link">
            {allLabel} <ArrowIcon />
          </Link>
        </Reveal>
        <Reveal as="ol" className="ind-grid">
          {items.map((it, i) => (
            <li key={it.industry} style={{ display: "contents" }}>
              <Link href={`${allHref}?industry=${encodeURIComponent(it.industry)}`} className="ind">
                <span className="n">{String(i + 1).padStart(2, "0")}</span>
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
