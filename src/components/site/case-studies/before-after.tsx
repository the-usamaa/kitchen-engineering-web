"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";

import { caseStudyCopy } from "@/content/case-studies";

type Img = { url: string; alt: string };

/**
 * Edge-to-edge comparison. An `<input type="range">` drives it, so keyboard, touch and mouse
 * work without custom handlers. One short nudge when it first scrolls into view.
 */
export function BeforeAfter({ before, after }: { before: Img; after: Img }) {
  const c = caseStudyCopy.study.beforeAfter;
  const box = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = box.current;
    const input = range.current;
    if (!el || !input || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const set = (v: number) => {
      el.style.setProperty("--p", `${v}%`);
      input.value = String(v);
    };
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const keys = [50, 36, 60, 50];
        const t0 = performance.now();
        const step = (t: number) => {
          if (el.classList.contains("drag")) return;
          const p = Math.min((t - t0) / 1200, 1);
          const k = p * 3;
          const seg = Math.min(Math.floor(k), 2);
          const f = 1 - Math.pow(1 - (k - seg), 3);
          set(keys[seg] + (keys[seg + 1] - keys[seg]) * f);
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.7 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="cs-ba-sec" aria-label={c.label}>
      <div
        className="cs-ba"
        ref={box}
        style={{ "--p": "50%" } as CSSProperties}
        onPointerDown={() => box.current?.classList.add("drag")}
        onPointerUp={() => box.current?.classList.remove("drag")}
        onPointerCancel={() => box.current?.classList.remove("drag")}
      >
        <Image src={after.url} alt={after.alt} fill sizes="100vw" />
        <Image className="ba-before" src={before.url} alt={before.alt} fill sizes="100vw" />
        <span className="tag site-label" style={{ left: "var(--site-gutter)" }}>
          {c.before}
        </span>
        <span className="tag site-label" style={{ right: "var(--site-gutter)" }}>
          {c.after}
        </span>
        <div className="ba-line" />
        <div className="ba-knob" aria-hidden="true">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="square"
          >
            <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" />
          </svg>
        </div>
        <input
          ref={range}
          className="ba-range"
          type="range"
          min={0}
          max={100}
          defaultValue={50}
          aria-label={c.range}
          onInput={(e) => box.current?.style.setProperty("--p", `${e.currentTarget.value}%`)}
          onBlur={() => box.current?.classList.remove("drag")}
        />
      </div>
    </section>
  );
}
