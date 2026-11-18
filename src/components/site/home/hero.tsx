"use client";

import { useCallback, useEffect, useRef, useState } from "react";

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
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.image}
                alt=""
                decoding="async"
                fetchPriority={n === 0 ? "high" : "low"}
                loading="eager"
              />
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
      <button type="button" className="hero-arrow prev" aria-label="Previous slide" onClick={prev}>
        <svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <button type="button" className="hero-arrow next" aria-label="Next slide" onClick={next}>
        <svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
      <div className="hero-dots" role="group" aria-label="Choose slide">
        {slides.map((s, n) => (
          <button
            key={n}
            type="button"
            className={n === active ? "on" : undefined}
            aria-label={`Show slide ${n + 1}`}
            aria-current={n === active ? "true" : undefined}
            onClick={() => setActive(n)}
          >
            <i style={{ animationDuration: `${INTERVAL_MS}ms` }} />
          </button>
        ))}
      </div>
    </section>
  );
}
