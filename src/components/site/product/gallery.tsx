"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";

export type GalleryImage = { url: string; alt: string };

const pad = (n: number) => String(n).padStart(2, "0");

/** Zoom is for a mouse or trackpad, and off when the visitor prefers less motion. */
const canZoom = () =>
  matchMedia("(hover: hover) and (pointer: fine)").matches &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Native scroll-snap track (swipe works without JS); thumbnails, arrows and arrow keys
 * drive it. On a mouse, clicking a slide zooms in and the zoom follows the pointer.
 */
export function ProductGallery({
  images,
  title,
  badge,
}: {
  images: GalleryImage[];
  title: string;
  badge: ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const pending = useRef<number | null>(null);
  const shown = useRef(0);
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState<number | null>(null);
  const count = images.length;

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const i = Math.round(el.scrollLeft / el.clientWidth);
        if (i === pending.current) pending.current = null;
        if (i !== shown.current) {
          shown.current = i;
          setIndex(i);
          setZoomed(null);
        }
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const next = (i + count) % count;
    pending.current = next;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: next * el.clientWidth, behavior: reduced ? "auto" : "smooth" });
  };
  const from = () => pending.current ?? index;

  if (count === 0) {
    return (
      <div className="gal single">
        <div className="stage">{badge}</div>
      </div>
    );
  }

  return (
    <div className={count > 1 ? "gal" : "gal single"}>
      {count > 1 && (
        <ul className="thumbs" aria-label="Choose a view">
          {images.map((img, n) => (
            <li key={img.url + n}>
              <button
                type="button"
                aria-current={n === index}
                aria-label={`View ${n + 1}${img.alt ? `: ${img.alt}` : ""}`}
                onClick={() => go(n)}
              >
                <Image src={img.url} alt="" fill sizes="64px" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="stage">
        <i className="mk tl" aria-hidden="true" />
        <i className="mk br" aria-hidden="true" />
        {badge}
        <div
          ref={track}
          className="track"
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label={`${title} images. Use arrow keys to change view.`}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              go(from() + 1);
            }
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              go(from() - 1);
            }
          }}
        >
          {images.map((img, n) => (
            <div
              key={img.url + n}
              className={zoomed === n ? "slide zoom" : "slide"}
              onClick={() => canZoom() && setZoomed((z) => (z === n ? null : n))}
              onPointerMove={
                zoomed === n
                  ? (e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      const shot = e.currentTarget.querySelector<HTMLElement>(".shot");
                      shot?.style.setProperty("--ox", `${((e.clientX - r.left) / r.width) * 100}%`);
                      shot?.style.setProperty("--oy", `${((e.clientY - r.top) / r.height) * 100}%`);
                    }
                  : undefined
              }
              onPointerLeave={zoomed === n ? () => setZoomed(null) : undefined}
            >
              <Image
                className="shot"
                src={img.url}
                alt={img.alt || title}
                fill
                priority={n === 0}
                sizes="(max-width: 760px) 100vw, (max-width: 1080px) 640px, 46vw"
              />
            </div>
          ))}
        </div>
        {count > 1 && (
          <div className="g-ui">
            <span className="g-count" aria-live="polite">
              <b>{pad(index + 1)}</b> / {pad(count)}
            </span>
            <span className="g-arrows">
              <button type="button" aria-label="Previous view" onClick={() => go(from() - 1)}>
                <Chevron d="M15 5l-7 7 7 7" />
              </button>
              <button type="button" aria-label="Next view" onClick={() => go(from() + 1)}>
                <Chevron d="M9 5l7 7-7 7" />
              </button>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function Chevron({ d }: { d: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="square"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}
