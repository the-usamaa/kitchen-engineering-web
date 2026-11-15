"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

import { FALLBACK_LOGO } from "@/config/site-contact";
import type { Logo } from "../chrome/site-header";

/**
 * Logo over the blurred hero film for ~2.3 s, once per session (the early layout script sets
 * html.intro). Always starts the hero's word rise, with or without the intro.
 */
export function Intro({ logo = FALLBACK_LOGO }: { logo?: Logo }) {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const hero = document.getElementById("hero");
    const timers: ReturnType<typeof setTimeout>[] = [];
    const showHero = () => requestAnimationFrame(() => hero?.classList.add("go"));

    if (!root.classList.contains("intro")) {
      showHero();
      return;
    }
    const el = layer.current;
    const end = () => {
      if (!root.classList.contains("intro") || !el) return;
      el.classList.add("out");
      root.classList.remove("intro");
      try {
        sessionStorage.setItem("ke-intro", "1");
      } catch {
        /* private mode: the intro may replay, that is fine */
      }
      timers.push(setTimeout(showHero, 250));
    };
    timers.push(setTimeout(end, 2300));
    el?.addEventListener("click", end);
    window.addEventListener("keydown", end, { once: true });
    return () => {
      timers.forEach(clearTimeout);
      el?.removeEventListener("click", end);
      window.removeEventListener("keydown", end);
      // Leaving the page mid-intro must not leave scrolling locked.
      root.classList.remove("intro");
    };
  }, []);

  return (
    <div className="intro-layer" ref={layer} aria-hidden="true">
      <div className="veil" />
      <Image className="mark" src={logo.src} alt="" width={logo.width} height={logo.height} priority unoptimized />
      <span className="skip">Skip</span>
    </div>
  );
}
