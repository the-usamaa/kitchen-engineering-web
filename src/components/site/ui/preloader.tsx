"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

/** Total length of the CSS sequence (type finishes ~2.15 s, curtain starts 2.9 s, ends 3.85 s). */
const CURTAIN_START_MS = 2900;
import { PRELOADER_KEY as STORAGE_KEY } from "./preloader-script";

/**
 * Session preloader: the KE mark rises, the wordmark types in, then a curtain lifts. Reusable on
 * any site section: it only needs the early script below in <head>/body to add `html.ke-pre`
 * before first paint. Ends on its own, or on click/key (skip). Fires `ke:ready` when the
 * page behind it may start its own entrance (hero words, header already slides via CSS).
 */
export function Preloader({
  mark = "/brand/mark.png",
  wordmark = "/brand/wordmark.png",
}: {
  mark?: string;
  wordmark?: string;
}) {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const el = layer.current;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const ready = () => window.dispatchEvent(new Event("ke:ready"));
    if (!root.classList.contains("ke-pre") || !el) {
      ready();
      return;
    }
    let ended = false;
    const end = (fast: boolean) => {
      if (ended) return;
      ended = true;
      if (fast) el.classList.add("out");
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {
        /* private mode: the preloader may replay, that is fine */
      }
      // Header and hero start while the curtain is still lifting.
      timers.push(
        setTimeout(
          () => {
            root.classList.remove("ke-pre");
            ready();
          },
          fast ? 250 : 350,
        ),
      );
    };
    timers.push(setTimeout(() => end(false), CURTAIN_START_MS));
    const skip = () => end(true);
    el.addEventListener("click", skip);
    window.addEventListener("keydown", skip, { once: true });
    return () => {
      timers.forEach(clearTimeout);
      el.removeEventListener("click", skip);
      window.removeEventListener("keydown", skip);
      root.classList.remove("ke-pre");
    };
  }, []);

  return (
    <div className="ke-preloader" ref={layer} aria-hidden="true">
      <div className="ke-pre-lock">
        <Image
          className="ke-pre-mark"
          src={mark}
          alt=""
          width={141}
          height={120}
          priority
          unoptimized
        />
        <span className="ke-pre-word">
          <Image src={wordmark} alt="" width={311} height={120} priority unoptimized />
          <i className="ke-pre-caret" />
        </span>
      </div>
      <span className="ke-pre-skip">Click to skip</span>
      <span className="ke-pre-edge" />
    </div>
  );
}
