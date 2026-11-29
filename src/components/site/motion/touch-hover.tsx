"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Cards whose hover effect (flame, corner marks, lifted machine, "view" button) touch screens get too. */
const CARDS =
  ".cat, .prod, .ind, .pg-card, .pg-tile, .pg-fig, .feat, .bl-card, .cs-card, .kit, .ke-card, .ke-photo, .ke-product";

/**
 * Phones and tablets have no hover, so the effects that desktop shows on hover play when a card
 * reaches the middle of the screen (`.is-hover`, styled next to each `:hover` rule). Product cards
 * with a second picture also swipe sideways between the two (`data-alt`). Does nothing on devices
 * with a mouse, and nothing when the visitor asks for reduced motion.
 */
export function TouchHover() {
  const pathname = usePathname();
  useEffect(() => {
    if (!window.matchMedia("(hover: none)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.target.classList.toggle("is-hover", e.isIntersecting);
      },
      { rootMargin: "-36% 0px -36% 0px" },
    );
    const cleanups: Array<() => void> = [];

    const swipe = (card: Element) => {
      const img = card.querySelector<HTMLElement>(".img");
      if (!img?.querySelector(".alt")) return;
      let x0 = 0;
      let y0 = 0;
      const down = (e: TouchEvent) => {
        x0 = e.touches[0].clientX;
        y0 = e.touches[0].clientY;
      };
      const up = (e: TouchEvent) => {
        const dx = e.changedTouches[0].clientX - x0;
        const dy = e.changedTouches[0].clientY - y0;
        if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
        if (dx < 0) card.setAttribute("data-alt", "");
        else card.removeAttribute("data-alt");
      };
      img.addEventListener("touchstart", down, { passive: true });
      img.addEventListener("touchend", up, { passive: true });
      cleanups.push(() => {
        img.removeEventListener("touchstart", down);
        img.removeEventListener("touchend", up);
      });
    };

    const scan = () => {
      document.querySelectorAll(CARDS).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        io.observe(el);
        if (el.matches(".prod")) swipe(el);
      });
    };
    let timer = 0;
    const later = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(scan, 120);
    };
    scan();
    const mo = new MutationObserver(later);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      window.clearTimeout(timer);
      mo.disconnect();
      io.disconnect();
      cleanups.forEach((fn) => fn());
    };
  }, [pathname]);
  return null;
}
