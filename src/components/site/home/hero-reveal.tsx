"use client";

import { useEffect } from "react";

/** Starts the hero's word rise: at once, or when the preloader behind it is done. */
export function HeroReveal() {
  useEffect(() => {
    const go = () =>
      requestAnimationFrame(() => document.getElementById("hero")?.classList.add("go"));
    if (!document.documentElement.classList.contains("ke-pre")) {
      go();
      return;
    }
    window.addEventListener("ke:ready", go, { once: true });
    return () => window.removeEventListener("ke:ready", go);
  }, []);
  return null;
}
