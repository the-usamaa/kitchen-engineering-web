"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import type { VideoSource } from "@/lib/content/video";

import { Reveal } from "../ui/reveal";

export type TestimonialItem = {
  quote: string;
  name: string;
  role: string;
  image: string | null;
  /** Set for a reel: a vertical video card that plays on tap. */
  video?: VideoSource | null;
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

const Chevron = ({ dir }: { dir: "l" | "r" }) => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="square"
    aria-hidden="true"
  >
    <path d={dir === "l" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
  </svg>
);

/** The clip inside a reel card: no native controls. Tap to pause or play; a thin red bar shows progress and can be tapped to seek. */
function ReelPlayer({ src, poster }: { src: string; poster?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const toggle = () => {
    const el = video.current;
    if (!el) return;
    if (el.paused) void el.play();
    else el.pause();
  };
  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const el = video.current;
    if (!el || !el.duration) return;
    const r = e.currentTarget.getBoundingClientRect();
    el.currentTime = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * el.duration;
  };
  return (
    <>
      <video
        ref={video}
        src={src}
        poster={poster}
        autoPlay
        playsInline
        onClick={toggle}
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          setProgress(el.duration ? el.currentTime / el.duration : 0);
        }}
        onEnded={() => setProgress(1)}
      />
      {paused && (
        <button type="button" className="reel-resume" onClick={toggle} aria-label="Play">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M7 4l13 8-13 8z" />
          </svg>
        </button>
      )}
      <div
        className="reel-bar"
        onClick={seek}
        role="progressbar"
        aria-label="Video progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
      >
        <i style={{ transform: `scaleX(${progress})` }} />
      </div>
    </>
  );
}

/** Vertical video card: cover frame and quote until tapped, then the clip plays inside the card. */
function ReelCard({ t }: { t: TestimonialItem }) {
  const [on, setOn] = useState(false);
  const v = t.video!;
  return (
    <li className={on ? "testi-card reel playing" : "testi-card reel"}>
      {on ? (
        v.kind === "file" ? (
          <ReelPlayer src={v.src} poster={t.image ?? undefined} />
        ) : (
          <iframe
            src={`${v.embed}${v.embed.includes("?") ? "&" : "?"}autoplay=1`}
            title={`${t.name}: video testimonial`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        )
      ) : (
        <>
          {t.image ? (
            <Image src={t.image} alt="" fill sizes="300px" style={{ objectFit: "cover" }} />
          ) : v.kind === "file" ? (
            <video src={`${v.src}#t=0.1`} preload="metadata" muted playsInline />
          ) : null}
          <button
            type="button"
            className="reel-play"
            onClick={() => setOn(true)}
            aria-label={`Play video: ${t.name}`}
          >
            <i aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M7 4l13 8-13 8z" />
              </svg>
            </i>
          </button>
          <figure className="reel-cap">
            <blockquote>&ldquo;{t.quote}&rdquo;</blockquote>
            <figcaption>
              <cite>
                {t.name}
                {t.role ? <small>{t.role}</small> : null}
              </cite>
            </figcaption>
          </figure>
        </>
      )}
    </li>
  );
}

/** Client quotes in a horizontal rail: drag with the mouse, swipe on touch, or use the arrows. */
export function Testimonials({
  label,
  heading,
  items,
}: {
  label: string;
  heading: string;
  items: TestimonialItem[];
}) {
  const rail = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  if (items.length === 0) return null;

  const step = (dir: 1 | -1) => {
    const el = rail.current;
    if (!el) return;
    const card = el.querySelector("li");
    const w = card ? card.getBoundingClientRect().width + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * w, behavior: "smooth" });
  };

  return (
    <section className="testi" aria-labelledby="testi-h">
      <div className="site-wrap">
        <Reveal className="sec-head">
          <div>
            <span className="site-label">{label}</span>
            <h2 className="h2" id="testi-h">
              {heading}
            </h2>
          </div>
          <div className="testi-tools">
            <button type="button" aria-label="Previous testimonials" onClick={() => step(-1)}>
              <Chevron dir="l" />
            </button>
            <button type="button" aria-label="Next testimonials" onClick={() => step(1)}>
              <Chevron dir="r" />
            </button>
          </div>
        </Reveal>
      </div>
      <ul
        ref={rail}
        className="testi-rail"
        tabIndex={0}
        aria-label={heading}
        onPointerDown={(e) => {
          // Touch scrolls natively; only mouse and pen need the manual drag.
          if (e.pointerType === "touch" || e.button !== 0) return;
          drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x;
          if (!d.moved && Math.abs(dx) > 6) {
            d.moved = true;
            e.currentTarget.classList.add("dragging");
            e.currentTarget.setPointerCapture(e.pointerId);
          }
          if (d.moved) e.currentTarget.scrollLeft = d.left - dx;
        }}
        onPointerUp={(e) => {
          drag.current = null;
          e.currentTarget.classList.remove("dragging");
        }}
        onPointerCancel={(e) => {
          drag.current = null;
          e.currentTarget.classList.remove("dragging");
        }}
        onDragStart={(e) => e.preventDefault()}
      >
        {items.map((t, i) =>
          t.video ? (
            <ReelCard key={`${t.name}-${i}`} t={t} />
          ) : (
            <li className="testi-card" key={`${t.name}-${i}`}>
              <figure style={{ margin: 0, display: "contents" }}>
                <blockquote>&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption>
                  <span className="av" aria-hidden="true">
                    {t.image ? (
                      <Image
                        src={t.image}
                        alt=""
                        fill
                        sizes="48px"
                        style={{ objectFit: "cover" }}
                      />
                    ) : (
                      initials(t.name)
                    )}
                  </span>
                  <cite>
                    {t.name}
                    {t.role ? <small>{t.role}</small> : null}
                  </cite>
                </figcaption>
              </figure>
            </li>
          ),
        )}
      </ul>
    </section>
  );
}
