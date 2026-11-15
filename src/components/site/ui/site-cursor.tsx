"use client";

import { useEffect, useRef } from "react";

/**
 * Simple brand cursor for chosen sections only: mark a section or card with data-cursor.
 * Inside it the native pointer hides and a small sharp red square (brand marker) follows,
 * growing slightly over links. Fine pointers only, off for reduced motion.
 */
export function SiteCursor() {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.documentElement;
    let x = 0,
      y = 0,
      cx = 0,
      cy = 0,
      raf = 0,
      active = false;
    const tick = () => {
      cx += (x - cx) * 0.22;
      cy += (y - cy) * 0.22;
      node.style.transform = `translate3d(${cx}px,${cy}px,0)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.1 ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const setZone = (zone: Element | null) => {
      const on = !!zone;
      if (on === active && !zone) return;
      active = on;
      root.classList.toggle("has-cursor", on);
      node.classList.toggle("on", on);
    };
    const move = (e: PointerEvent) => {
      if (!active) {
        cx = x = e.clientX;
        cy = y = e.clientY;
      }
      x = e.clientX;
      y = e.clientY;
      setZone((e.target as Element | null)?.closest?.("[data-cursor]") ?? null);
      kick();
    };
    const leave = () => setZone(null);
    const down = () => node.classList.add("press");
    const up = () => node.classList.remove("press");
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      root.classList.remove("has-cursor");
    };
  }, []);

  return (
    <div className="kc" ref={el} aria-hidden="true">
      <span className="kc-box" />
    </div>
  );
}
