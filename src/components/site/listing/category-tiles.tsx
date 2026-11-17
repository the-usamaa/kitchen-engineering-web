"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { listingCopy } from "@/content/listing";
import { PRODUCTS_BASE } from "@/lib/content/paths";
import type { RailTile } from "@/lib/site/listing-data";
import { ChevronIcon } from "../ui/icons";

/**
 * Category tiles in one row: arrows scroll it, "View all" opens it into a grid, so any number
 * of categories fits. The current category (or "All equipment") is marked and scrolled into view.
 */
export function CategoryTiles({
  label,
  tiles,
  total,
  mosaic,
  current,
}: {
  label: string;
  tiles: RailTile[];
  total: number;
  mosaic: string[];
  /** A category slug, "*" for All equipment, or nothing. */
  current?: string;
}) {
  const rail = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [edges, setEdges] = useState({ start: true, end: false });
  const copy = listingCopy.rail;

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const measure = () => {
      const max = el.scrollWidth - el.clientWidth - 2;
      setEdges({ start: el.scrollLeft <= 2, end: el.scrollLeft >= max });
    };
    const cur = el.querySelector<HTMLElement>('[aria-current="page"]');
    if (cur) el.scrollLeft = (cur.parentElement?.offsetLeft ?? 0) - 8;
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    addEventListener("resize", measure);
    return () => {
      el.removeEventListener("scroll", measure);
      removeEventListener("resize", measure);
    };
  }, [tiles.length, open]);

  const scrollBy = (dir: 1 | -1) => {
    const el = rail.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div className="cats-box">
      <div className="cats-head">
        <span className="site-label">{label}</span>
        <div className="cats-tools">
          <button
            type="button"
            className="arr"
            aria-label={copy.left}
            disabled={open || edges.start}
            onClick={() => scrollBy(-1)}
          >
            <ChevronIcon dir="left" />
          </button>
          <button
            type="button"
            className="arr"
            aria-label={copy.right}
            disabled={open || edges.end}
            onClick={() => scrollBy(1)}
          >
            <ChevronIcon dir="right" />
          </button>
          <button
            type="button"
            className="all-t"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? copy.less : copy.viewAll(tiles.length)}
          </button>
        </div>
      </div>
      <div className={["cats-shell", open && "open", edges.end && "end"].filter(Boolean).join(" ")}>
        <ul className="cats" ref={rail} aria-label="Categories">
          <li>
            <Link
              className="cat all"
              href={PRODUCTS_BASE}
              aria-current={current === "*" ? "page" : undefined}
            >
              <span className="mosaic" aria-hidden="true">
                {mosaic.slice(0, 4).map((src) => (
                  <span key={src} className="cell">
                    <Image src={src} alt="" fill sizes="80px" />
                  </span>
                ))}
              </span>
              <span className="lbl">
                <b>{copy.all}</b>
                <small>{copy.count(total)}</small>
              </span>
              <i />
            </Link>
          </li>
          {tiles.map((t) => (
            <li key={t.slug}>
              <Link
                className="cat"
                href={t.href}
                aria-current={current === t.slug ? "page" : undefined}
              >
                {t.image && (
                  <Image src={t.image} alt="" fill sizes="(max-width: 860px) 42vw, 170px" />
                )}
                <span className="lbl">
                  <b>{t.name}</b>
                  <small>{copy.count(t.count)}</small>
                </span>
                <i />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
