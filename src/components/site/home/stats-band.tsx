"use client";

import { useEffect, useRef } from "react";

import { Reveal } from "../ui/reveal";

export type Stat = { value: number; suffix: string; label: string };

/** Four headline numbers; each counts up once when scrolled into view (static when motion is reduced). */
export function StatsBand({
  label,
  heading,
  items,
}: {
  label: string;
  heading: string;
  items: readonly Stat[];
}) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nums = [...el.querySelectorAll<HTMLElement>("[data-count]")];
    const frames: number[] = [];
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        nums.forEach((n, k) => {
          const end = Number(n.dataset.count);
          const t0 = performance.now();
          const tick = (t: number) => {
            const p = Math.min((t - t0) / 1200, 1);
            n.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 4))));
            if (p < 1) frames[k] = requestAnimationFrame(tick);
          };
          frames[k] = requestAnimationFrame(tick);
        });
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      frames.forEach(cancelAnimationFrame);
    };
  }, []);
  return (
    <section className="stats on-dark" aria-labelledby="stats-h">
      <div className="site-wrap">
        <Reveal className="sec-head">
          <div>
            <span className="site-label">{label}</span>
            <h2 className="h2" id="stats-h">
              {heading}
            </h2>
          </div>
        </Reveal>
        <div className="stats-grid" ref={root}>
          {items.map((s) => (
            <div className="stat" key={s.label}>
              <b>
                <span data-count={s.value}>{s.value}</span>
                <em>{s.suffix}</em>
              </b>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
