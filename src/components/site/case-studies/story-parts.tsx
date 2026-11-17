"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Figure that counts up once when scrolled into view. Plain numbers only; other values show as is. */
export function Figure({ value, label }: { value: string; label: string }) {
  const el = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = el.current;
    const m = /^(\D*)(\d{1,6})(\D*)$/.exec(value);
    if (!node || !m || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [, pre, num, post] = m;
    const end = Number(num);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (t: number) => {
          const p = Math.min((t - t0) / 900, 1);
          node.textContent = `${pre}${Math.round(end * (1 - Math.pow(1 - p, 4)))}${post}`;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.8 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [value]);
  return (
    <div>
      <b ref={el}>{value}</b>
      <span className="site-label">{label}</span>
    </div>
  );
}

/** Photo that drifts a little slower than the page. Transform only; off for reduced motion. */
export function Drift({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    const section = el?.parentElement;
    if (!el || !section || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ticking = false;
    const move = () => {
      ticking = false;
      const r = section.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      el.style.transform = `translate3d(0,${(k * -6).toFixed(2)}%,0)`;
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(move);
    };
    move();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div className="im" ref={box}>
      {children}
    </div>
  );
}
