"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

declare global {
  interface Window {
    KE?: { init: (scope?: ParentNode) => void; replay: (el: Element) => void };
  }
}

/**
 * Loads the Kitchen Engineering motion kit (public/motion/ke-motion.js, styles in ke-motion.css)
 * and re-runs its setup after every client-side navigation, so pieces on the new page animate.
 * Docs: docs/08-motion.md. Renders the scroll progress bar.
 */
let scriptReady = false;
const READY_EVENT = "ke:motion-ready";

export function KeMotion() {
  const pathname = usePathname();
  useEffect(() => {
    // The kit edits the DOM (splits headline words, sizes canvases, adds corner marks), so it
    // must not run before React has hydrated or React throws the changes away and warns of a
    // mismatch. The script loads after the page load event; after that, new markup (streaming,
    // client navigation) is picked up by a short-lived observer. The kit marks what it has
    // done, so repeat runs are cheap.
    let timer = 0;
    let mo: MutationObserver | undefined;
    let stop = 0;
    const run = () => window.KE?.init(document);
    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(run, 80);
    };
    const start = () => {
      mo = new MutationObserver(schedule);
      mo.observe(document.body, { childList: true, subtree: true });
      schedule();
      stop = window.setTimeout(() => mo?.disconnect(), 6000);
    };
    if (scriptReady) start();
    else window.addEventListener(READY_EVENT, start, { once: true });
    return () => {
      window.removeEventListener(READY_EVENT, start);
      mo?.disconnect();
      window.clearTimeout(timer);
      window.clearTimeout(stop);
    };
  }, [pathname]);
  return (
    <>
      <div className="ke-progress" aria-hidden="true" />
      <Script
        src="/motion/ke-motion.js"
        strategy="lazyOnload"
        onReady={() => {
          scriptReady = true;
          window.dispatchEvent(new Event(READY_EVENT));
        }}
      />
    </>
  );
}
