"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Background image that drifts slightly slower than the page (transform only; off for reduced motion). */
export function ParallaxImage({ children }: { children: ReactNode }) {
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
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      el.style.transform = `translate3d(0,${p * -6}%,0)`;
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
    <div className="svc-img" ref={box}>
      {children}
    </div>
  );
}
