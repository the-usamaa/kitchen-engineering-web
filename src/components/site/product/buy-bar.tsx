"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Bottom bar with price and actions. Slides up once the hero buttons (`watch`) scroll out
 * above the viewport, hides again over the footer, and hides the floating WhatsApp button
 * while it is up. Section links follow the reader.
 */
export function BuyBar({
  watch,
  title,
  priceLine,
  image,
  links,
  children,
}: {
  watch: string;
  title: string;
  priceLine: string;
  image: string | null;
  links: { href: string; label: string }[];
  children: ReactNode;
}) {
  const [on, setOn] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const state = useRef({ past: false, footer: false });

  useEffect(() => {
    const ctas = document.querySelector(watch);
    const footer = document.querySelector("footer");
    if (!ctas || typeof IntersectionObserver === "undefined") return;
    const sync = () => setOn(state.current.past && !state.current.footer);
    const ctaIO = new IntersectionObserver(([e]) => {
      state.current.past = !e.isIntersecting && e.boundingClientRect.top < 0;
      sync();
    });
    ctaIO.observe(ctas);
    const footIO = new IntersectionObserver(
      ([e]) => {
        state.current.footer = e.isIntersecting;
        sync();
      },
      { rootMargin: "0px 0px -40% 0px" },
    );
    if (footer) footIO.observe(footer);
    const secIO = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    links.forEach((l) => {
      const el = document.querySelector(l.href);
      if (el) secIO.observe(el);
    });
    return () => {
      ctaIO.disconnect();
      footIO.disconnect();
      secIO.disconnect();
    };
  }, [watch, links]);

  useEffect(() => {
    document.body.classList.toggle("bar-on", on);
    return () => document.body.classList.remove("bar-on");
  }, [on]);

  return (
    <div className={on ? "pd-bar on-dark on" : "pd-bar on-dark"} inert={!on}>
      <div className="site-wrap">
        <div className="who">
          {image && (
            <span className="th" aria-hidden="true">
              <Image src={image} alt="" fill sizes="40px" />
            </span>
          )}
          <span className="nm">
            <b>{title}</b>
            <span>{priceLine}</span>
          </span>
        </div>
        {links.length > 1 && (
          <nav aria-label="On this page">
            {links.map((l) => (
              <a key={l.href} href={l.href} className={active === l.href ? "on" : undefined}>
                {l.label}
              </a>
            ))}
          </nav>
        )}
        <div className="acts">{children}</div>
      </div>
    </div>
  );
}
