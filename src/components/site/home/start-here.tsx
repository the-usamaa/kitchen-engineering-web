"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { START_CHOICES, startChoice, type StartChoiceId } from "@/lib/site/home-cta";
import { Reveal } from "../ui/reveal";
import { WhatsAppIcon } from "../ui/icons";
import { WhatsAppLink } from "../ui/whatsapp-link";

export function StartHere({
  label,
  heading,
  body,
  callLabel,
  phoneDisplay,
  phoneTel,
  whatsappNumber,
}: {
  label: string;
  heading: string;
  body: string;
  callLabel: string;
  phoneDisplay: string;
  phoneTel: string;
  whatsappNumber: string;
}) {
  const [choice, setChoice] = useState<StartChoiceId>("cafe");
  const [shown, setShown] = useState<StartChoiceId>("cafe");
  const [swap, setSwap] = useState(false);
  const cta = useRef<HTMLElement>(null);
  const glow = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const el = cta.current;
    const g = glow.current;
    if (!el || !g || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      g.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`;
    };
    el.addEventListener("pointermove", move);
    return () => el.removeEventListener("pointermove", move);
  }, []);

  const pick = (id: StartChoiceId) => {
    setChoice(id);
    clearTimeout(timer.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setShown(id);
    setSwap(true);
    timer.current = setTimeout(() => {
      setShown(id);
      setSwap(false);
    }, 150);
  };

  const { button } = startChoice(shown);
  const { message } = startChoice(choice);
  return (
    <div className="end end-cta on-dark" id="start">
      <div>
        <section className="cta" ref={cta} aria-labelledby="cta-h" data-cursor="">
          <div className="cta-img">
            <Image src="/home/start.jpg" alt="" fill sizes="100vw" />
          </div>
          <span className="glow" ref={glow} aria-hidden="true" />
          <Reveal className="inner">
            <span className="site-label" style={{ color: "#cfcfcf" }}>
              {label}
            </span>
            <h2 id="cta-h">{heading}</h2>
            <p>{body}</p>
            <div className="picks" role="group" aria-label={heading}>
              {START_CHOICES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="pick"
                  aria-pressed={choice === c.id}
                  onClick={() => pick(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <WhatsAppLink
              id="wa-big"
              number={whatsappNumber}
              message={message}
              className={`btn btn-primary wa-big${swap ? "swap" : ""}`}
            >
              <WhatsAppIcon />
              <span className="btn-t" data-t={button}>
                <span>{button}</span>
              </span>
            </WhatsAppLink>
            <a href={`tel:${phoneTel}`} className="call">
              {callLabel} {phoneDisplay}
            </a>
          </Reveal>
        </section>
      </div>
    </div>
  );
}
