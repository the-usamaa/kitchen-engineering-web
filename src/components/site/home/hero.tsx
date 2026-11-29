"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { responsiveSrcSet } from "@/lib/media/image-loader";
import { MOBILE_ART, MOBILE_ART_QUERY, MOBILE_FOCUS } from "@/lib/media/mobile-art";
import { splitWords } from "@/lib/site/motion";
import { SiteButton } from "../ui/site-button";

export type HeroSlide = {
  line: string;
  eyebrow?: string;
  sub?: string;
  /** Word in `line` shown in the red marked box. */
  mark?: string;
  image: string;
  alt: string;
  ctas: { label: string; href: string; variant: "light" | "ghost" }[];
};

const INTERVAL_MS = 7000;

/** Three-slide hero: each background slowly zooms in, slides cross-fade. */
export function Hero({ slides }: { slides: HeroSlide[] }) {
  const [active, setActive] = useState(0);
  const [started, setStarted] = useState(false);
  const paused = useRef(false);
  const count = slides.length;

  // Start the clock once the preloader (if any) is done, like the word reveal.
  useEffect(() => {
    const go = () => setStarted(true);
    if (!document.documentElement.classList.contains("ke-pre")) {
      go();
      return;
    }
    window.addEventListener("ke:ready", go, { once: true });
    return () => window.removeEventListener("ke:ready", go);
  }, []);

  const next = useCallback(() => setActive((i) => (i + 1) % count), [count]);
  const prev = () => setActive((i) => (i - 1 + count) % count);

  // Drag (mouse, pen or finger) to change slide: left for next, right for previous. A drag that
  // moves is not a click, so a CTA under the pointer is not followed.
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const swallowClick = useRef(false);
  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if ((e.target as HTMLElement).closest(".hero-ui")) return;
    drag.current = { x: e.clientX, y: e.clientY, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || d.moved) return;
    if (Math.abs(e.clientX - d.x) > 8 && Math.abs(e.clientX - d.x) > Math.abs(e.clientY - d.y)) {
      d.moved = true;
      e.currentTarget.classList.add("dragging");
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };
  const endDrag = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current;
    drag.current = null;
    e.currentTarget.classList.remove("dragging");
    if (!d) return;
    // Judged from where the press ended, so a fast flick with few move events still counts.
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) <= 50 || Math.abs(dx) <= Math.abs(dy)) return;
    swallowClick.current = true;
    window.setTimeout(() => (swallowClick.current = false), 0);
    (dx < 0 ? next : prev)();
  };

  // `active` is a dependency so any manual change restarts the countdown.
  useEffect(() => {
    if (!started) return;
    const id = window.setInterval(() => {
      if (!paused.current && !document.hidden) next();
    }, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [started, active, next]);

  return (
    <section
      className="hero on-dark"
      id="hero"
      aria-roledescription="carousel"
      aria-label="Kitchen Engineering"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={(e) => {
        // Swallow the click that ends a drag.
        if (swallowClick.current) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
      onDragStart={(e) => e.preventDefault()}
    >
      {slides.map((s, n) => {
        const Heading = n === 0 ? "h1" : "h2";
        const words = splitWords(s.line);
        return (
          <div
            key={n}
            className={n === active ? "slide active left" : "slide left"}
            role="group"
            aria-roledescription="slide"
            aria-label={`${n + 1} of ${count}`}
            aria-hidden={n === active ? undefined : true}
            inert={n === active ? undefined : true}
          >
            <div className="bg" aria-hidden="true">
              <picture>
                {MOBILE_ART[s.image] ? (
                  <source
                    media={MOBILE_ART_QUERY}
                    srcSet={responsiveSrcSet(MOBILE_ART[s.image])}
                    sizes="100vw"
                  />
                ) : null}
                <img
                  src={s.image}
                  srcSet={responsiveSrcSet(s.image)}
                  sizes="100vw"
                  style={
                    MOBILE_FOCUS[s.image]
                      ? ({ "--pos": MOBILE_FOCUS[s.image] } as React.CSSProperties)
                      : undefined
                  }
                  alt=""
                  decoding="async"
                  fetchPriority={n === 0 ? "high" : "low"}
                  loading={n === 0 ? "eager" : "lazy"}
                />
              </picture>
            </div>
            <div className="hero-body">
              {s.eyebrow ? <p className="eyebrow">{s.eyebrow}</p> : null}
              <Heading className="hl">
                {words.map((w, i) => (
                  <span key={i}>
                    <span className="w">
                      <span
                        className={s.mark && w === s.mark ? "mark" : undefined}
                        style={{ "--i": i } as React.CSSProperties}
                      >
                        {w}
                      </span>
                    </span>
                    {i < words.length - 1 ? " " : null}
                  </span>
                ))}
              </Heading>
              {s.sub ? <p className="sub">{s.sub}</p> : null}
              <div className="ctas">
                {s.ctas.map((c) => (
                  <SiteButton key={c.href + c.label} href={c.href} variant={c.variant}>
                    {c.label}
                  </SiteButton>
                ))}
              </div>
            </div>
          </div>
        );
      })}
      <div className="frame" aria-hidden="true">
        <i className="mk tl" />
        <i className="mk br" />
      </div>
      <div className="ke-viewer__ui hero-ui">
        <div className="ke-viewer__cap">
          {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </div>
        <button type="button" className="hero-step" aria-label="Previous slide" onClick={prev}>
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="square"
            aria-hidden="true"
          >
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <div className="ke-viewer__nav" role="group" aria-label="Choose slide">
          {slides.map((s, n) => (
            <button
              key={n}
              type="button"
              aria-label={`Show slide ${n + 1}`}
              aria-current={n === active ? "true" : "false"}
              onClick={() => setActive(n)}
            />
          ))}
        </div>
        <button type="button" className="hero-step" aria-label="Next slide" onClick={next}>
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="square"
            aria-hidden="true"
          >
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </section>
  );
}
