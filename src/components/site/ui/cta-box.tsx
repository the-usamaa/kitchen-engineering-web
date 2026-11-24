"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { Reveal } from "./reveal";
import { BtnLabel, btnClass } from "./site-button";
import { WhatsAppLink } from "./whatsapp-link";

/**
 * Closing call-to-action for the archive and article pages: an open frame (hairlines that run
 * past the corners, red squares, dots; the same frame as the About statement) with no fill. On
 * hover the box fills and a flame glow drifts about inside it, following the pointer (or
 * wandering by itself while the pointer rests). Styles are in case-studies.css.
 */
export function CtaBox({
  heading,
  lede,
  button,
  whatsapp,
  children,
}: {
  /** [first line, highlighted word on the second line, trailing mark]. */
  heading: readonly [string, string, string];
  lede?: string;
  button: string;
  whatsapp: { number: string; message: string };
  children?: ReactNode;
}) {
  const [lead, word, stop] = heading;
  const box = useRef<HTMLDivElement>(null);
  const blob = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = box.current;
    const b = blob.current;
    if (!el || !b) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let x = 0.7;
    let y = 1;
    let tx = 0.7;
    let ty = 1;
    let lastMove = 0;
    let nextWander = 0;
    const paint = (now: number) => {
      // Rests on a random spot, picks a new one every 1.2 to 2.4s, unless the pointer moved lately.
      if (now - lastMove > 900 && now > nextWander) {
        tx = 0.1 + Math.random() * 0.8;
        ty = 0.35 + Math.random() * 0.75;
        nextWander = now + 1200 + Math.random() * 1200;
      }
      x += (tx - x) * 0.05;
      y += (ty - y) * 0.05;
      b.style.left = `${x * 100}%`;
      b.style.top = `${y * 100}%`;
      raf = requestAnimationFrame(paint);
    };
    const enter = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(paint);
    };
    const leave = () => cancelAnimationFrame(raf);
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width;
      ty = (e.clientY - r.top) / r.height;
      lastMove = performance.now();
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <section className="cs-cta" id="wa-big">
      <div className="site-wrap">
        <Reveal>
          <div className="cta-box" ref={box}>
            <span className="fill" aria-hidden="true">
              <span className="blob" ref={blob} />
            </span>
            <i className="l t" aria-hidden="true" />
            <i className="l b" aria-hidden="true" />
            <i className="l s" aria-hidden="true" />
            <i className="l e" aria-hidden="true" />
            <i className="sq a" aria-hidden="true" />
            <i className="sq z" aria-hidden="true" />
            <span className="dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <div className="txt">
              <h2>
                {lead}
                <br />
                <b>{word}</b>
                {stop}
              </h2>
              {lede && <p>{lede}</p>}
            </div>
            <div className="act">
              <WhatsAppLink
                number={whatsapp.number}
                message={whatsapp.message}
                className={btnClass("primary")}
              >
                <BtnLabel>{button}</BtnLabel>
              </WhatsAppLink>
              {children}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
