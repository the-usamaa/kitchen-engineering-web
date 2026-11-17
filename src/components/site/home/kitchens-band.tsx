"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import { homeCopy } from "@/content/home";
import { Reveal } from "../ui/reveal";
import { SiteButton } from "../ui/site-button";
import { ArrowIcon } from "../ui/icons";

type Step = { t: string; d: string };

/**
 * The whole-kitchen band. Shows a still photo; the play button starts the workshop film as
 * the background (muted, looping, loaded only on demand) and pauses it again.
 */
export function KitchensBand({
  label,
  heading,
  body,
  steps,
  cta,
  href,
}: {
  label: string;
  heading: string;
  body: string;
  steps: readonly Step[];
  cta: string;
  href: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [shown, setShown] = useState(false);
  const { play, pause } = homeCopy.kitchens;

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(
        () => setPlaying(true),
        () => setPlaying(false),
      );
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  return (
    <section className="svc on-dark" id="kitchens" aria-labelledby="svc-h">
      <div className="svc-media" data-playing={playing} data-shown={shown} aria-hidden="true">
        <Image src="/home/workshop.jpg" alt="" fill sizes="100vw" />
        <video ref={video} muted loop playsInline preload="none" onPlaying={() => setShown(true)}>
          <source src="/home/intro.mp4" type="video/mp4" />
        </video>
      </div>
      <div className="site-wrap">
        <div className="svc-top">
          <Reveal className="card">
            <span className="site-label" style={{ color: "#cfcfcf" }}>
              {label}
            </span>
            <h2 className="h2" id="svc-h">
              {heading}
            </h2>
            <p>{body}</p>
            <SiteButton href={href} variant="primary" icon={<ArrowIcon />}>
              {cta}
            </SiteButton>
          </Reveal>
          <button type="button" className="svc-play" aria-pressed={playing} onClick={toggle}>
            <span className="lbl">{playing ? pause : play}</span>
            <span className="disc" aria-hidden="true">
              {playing ? (
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <path d="M8 5.5v13l11-6.5z" />
                </svg>
              )}
            </span>
          </button>
        </div>
        <Reveal as="ol" className="steps" delay={120}>
          {steps.map((s, i) => (
            <li key={s.t}>
              <span className="n">{String(i + 1).padStart(2, "0")}</span>
              <span className="t">{s.t}</span>
              <span className="d">{s.d}</span>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
