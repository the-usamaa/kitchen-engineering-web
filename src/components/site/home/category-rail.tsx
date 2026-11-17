"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { ArrowIcon } from "../ui/icons";

export type RailItem = { name: string; href: string; image: string | null; alt: string };

/**
 * Desktop: the section pins and vertical scroll moves the row sideways. Phones and reduced
 * motion: a plain swipe row. Renders nothing without categories.
 */
export function CategoryRail({
  items,
  label,
  heading,
  allLabel,
  allMeta,
  allHref,
}: {
  items: RailItem[];
  label: string;
  heading: string;
  allLabel: string;
  allMeta: string;
  allHref: string;
}) {
  const sec = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const s = sec.current;
    const t = track.current;
    const box = pin.current;
    if (!s || !t || !box) return;
    const wide = matchMedia("(min-width: 861px)");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let shift = 0;

    // The pin is as tall as its content plus equal padding, and parks itself in the middle of
    // the screen, so the white space above the section and below it is the same padding.
    let stuckTop = 0;
    const move = () => {
      if (!shift) return;
      const p = Math.min(1, Math.max(0, (stuckTop - s.getBoundingClientRect().top) / shift));
      t.style.transform = `translate3d(${-p * shift}px,0,0)`;
    };
    const layout = () => {
      if (!wide.matches || motion.matches) {
        s.style.height = "";
        box.style.removeProperty("top");
        t.style.transform = "";
        shift = 0;
        return;
      }
      shift = Math.max(0, t.scrollWidth - t.clientWidth);
      stuckTop = Math.max(0, (innerHeight - box.offsetHeight) / 2);
      box.style.top = `${stuckTop}px`;
      s.style.height = `${box.offsetHeight + shift}px`;
      move();
    };
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        move();
        ticking = false;
      });
    };
    layout();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", layout);
    addEventListener("load", layout);
    addEventListener("pageshow", layout);
    wide.addEventListener("change", layout);
    motion.addEventListener("change", layout);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", layout);
      removeEventListener("load", layout);
      removeEventListener("pageshow", layout);
      wide.removeEventListener("change", layout);
      motion.removeEventListener("change", layout);
      s.style.height = "";
      box.style.removeProperty("top");
      t.style.transform = "";
    };
  }, [items.length]);

  if (items.length === 0) return null;
  return (
    <section className="cats-sec" id="products" aria-labelledby="cat-h" ref={sec}>
      <div className="cats-pin" ref={pin}>
        <div className="site-wrap" style={{ width: "100%" }}>
          <div className="sec-head">
            <div>
              <span className="site-label">{label}</span>
              <h2 className="h2" id="cat-h">
                {heading}
              </h2>
            </div>
          </div>
          <div className="track" ref={track}>
            {items.map((c, i) => (
              <Link key={c.href + i} href={c.href} className="cat" data-cursor="">
                <div className="img">
                  {c.image && (
                    <Image
                      src={c.image}
                      alt={c.alt}
                      fill
                      sizes="(max-width: 860px) 72vw, 24vw"
                      loading="eager"
                    />
                  )}
                  <span className="idx">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <div className="meta">
                  <h3>{c.name}</h3>
                  <ArrowIcon />
                </div>
              </Link>
            ))}
            <Link href={allHref} className="cat all" data-cursor="">
              <div className="img">
                <span className="knobs" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <strong>{allLabel}</strong>
                <span className="go">
                  <ArrowIcon />
                </span>
              </div>
              <div className="meta">
                <h3>{allMeta}</h3>
                <ArrowIcon />
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
