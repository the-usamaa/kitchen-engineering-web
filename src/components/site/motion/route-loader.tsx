"use client";

import { useEffect, useState } from "react";

import { KE_MARK_SVG } from "./ke-logo-svg";
import "./route-loader.css";

const MARK = KE_MARK_SVG.replace('class="ke-logo"', 'class="ke-logo ke-logo--loading"').replace(
  ' role="img" aria-label="Kitchen Engineering"',
  ' aria-hidden="true" focusable="false"',
);

/**
 * Route loader: the logo mark as a loader (knobs light one by one, the bar fills, from the motion
 * pack) while a link to another page is loading. The page behind stays until the next one is
 * ready, so there is never a blank or skeleton page; it appears after 250 ms via CSS.
 *
 * Paging or filtering inside an archive instead marks the card grid `data-pending`, which turns
 * the cards into skeleton tiles until the new set arrives (see site-motion.css).
 *
 * Kept apart from KeMotion because anything using usePathname() is hidden while a navigation is
 * pending.
 */
export function RouteLoader() {
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let timer = 0;
    const where = () => location.pathname + location.search;
    const clear = () => {
      window.clearInterval(timer);
      setBusy(false);
      document
        .querySelectorAll("[data-pending]")
        .forEach((el) => el.removeAttribute("data-pending"));
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target || a.hasAttribute("download")) return;
      let u: URL;
      try {
        u = new URL(a.href, location.href);
      } catch {
        return;
      }
      if (u.origin !== location.origin || u.pathname.startsWith("/admin")) return;
      if (u.pathname + u.search === where()) return;
      const from = where();
      const t0 = Date.now();
      const archive = document.querySelector("[data-archive]");
      // Same archive (next page, a filter chip): skeleton cards. Anywhere else: the logo loader.
      const inArchive =
        archive && u.pathname === location.pathname
          ? a.closest(".pager, .chips-f, .subcats, .cs-filters, .bl-filters")
          : null;
      if (inArchive && archive) archive.setAttribute("data-pending", "");
      else setBusy(true);
      window.clearInterval(timer);
      timer = window.setInterval(() => {
        if (where() !== from || Date.now() - t0 > 10000) clear();
      }, 120);
    };
    // Capture phase: Next's Link calls preventDefault() before a bubbling listener would run.
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.clearInterval(timer);
    };
  }, []);

  return (
    <div className={`rl${busy ? "on" : ""}`} role="status" aria-live="polite">
      <span className="rl-mark" aria-hidden="true" dangerouslySetInnerHTML={{ __html: MARK }} />
      <span className="rl-sr">{busy ? "Loading" : ""}</span>
    </div>
  );
}
