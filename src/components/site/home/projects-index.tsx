"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { Reveal } from "../ui/reveal";
import { ArrowIcon } from "../ui/icons";

export type ProjectItem = {
  title: string;
  href: string;
  image: string | null;
  meta: string;
  alt: string;
};

/** Numbered list with a sticky preview; hovering or focusing a row wipes its photo in. */
export function ProjectsIndex({
  items,
  label,
  heading,
  allLabel,
  allHref,
  bare,
}: {
  items: ProjectItem[];
  label?: string;
  heading?: string;
  allLabel?: string;
  allHref?: string;
  /** Just the list and preview, to sit inside another section (no section wrapper or heading). */
  bare?: boolean;
}) {
  const [active, setActive] = useState(0);
  if (items.length === 0) return null;
  const pad = (n: number) => String(n).padStart(2, "0");
  const grid = (
    <div className="proj-grid">
      <Reveal as="ol" className={bare ? "plist flat" : "plist"}>
        {items.map((p, i) => (
          <li key={p.href + i}>
            <Link
              href={p.href}
              data-cursor=""
              className={i === active ? "on" : undefined}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
            >
              <span className="thumb">
                {p.image && <Image src={p.image} alt={p.alt} fill sizes="100vw" />}
              </span>
              <span className="n">{pad(i + 1)}</span>
              <h3>{p.title}</h3>
              <span className="meta">{p.meta}</span>
            </Link>
          </li>
        ))}
      </Reveal>
      <Reveal className="preview" delay={100}>
        <div aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
          {items.map((p, i) =>
            p.image ? (
              <Image
                key={p.href + i}
                className={i === active ? "on" : undefined}
                src={p.image}
                alt=""
                fill
                sizes="50vw"
              />
            ) : null,
          )}
          <i className="mk tl" />
          <i className="mk br" />
        </div>
      </Reveal>
    </div>
  );
  if (bare) return grid;
  return (
    <section className="sec" id="projects" aria-labelledby="proj-h">
      <div className="site-wrap">
        <Reveal className="sec-head">
          <div>
            <span className="site-label">{label}</span>
            <h2 className="h2" id="proj-h">
              {heading}
            </h2>
          </div>
          {allHref && (
            <Link href={allHref} className="site-link">
              {allLabel} <ArrowIcon />
            </Link>
          )}
        </Reveal>
        {grid}
      </div>
    </section>
  );
}
