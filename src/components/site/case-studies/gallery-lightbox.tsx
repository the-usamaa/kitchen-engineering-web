"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import { caseStudyCopy } from "@/content/case-studies";

type Img = { url: string; alt: string };

const pad = (n: number) => String(n).padStart(2, "0");
const Icon = ({ d }: { d: string }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="square"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);

/** Photo mosaic with a native `<dialog>` viewer. Arrow keys switch photos instantly. */
export function GalleryLightbox({ images }: { images: Img[] }) {
  const c = caseStudyCopy.study.gallery;
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [cur, setCur] = useState(0);
  if (images.length === 0) return null;

  const show = (i: number) => setCur((i + images.length) % images.length);
  const open = (i: number, el: HTMLElement) => {
    opener.current = el;
    setCur(i);
    dialog.current?.showModal();
  };
  const close = () => {
    const d = dialog.current;
    if (!d) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return d.close();
    d.classList.add("closing");
    setTimeout(() => {
      d.close();
      d.classList.remove("closing");
    }, 150);
  };
  const img = images[cur];

  return (
    <>
      <div className="cs-gal">
        {images.map((im, i) => (
          <button
            key={im.url}
            type="button"
            aria-label={`${c.open} ${i + 1}: ${im.alt}`}
            onClick={(e) => open(i, e.currentTarget)}
          >
            <Image src={im.url} alt={im.alt} fill sizes="(max-width: 700px) 100vw, 40vw" />
            <span className="zoom" aria-hidden="true">
              <Icon d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
            </span>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="cs-lb"
        aria-label={c.viewer}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClose={() => {
          opener.current?.focus();
        }}
        onClick={(e) => {
          const t = e.target as HTMLElement;
          if (
            t === dialog.current ||
            t.classList.contains("lb-stage") ||
            t.classList.contains("lb-in")
          )
            close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") show(cur - 1);
          else if (e.key === "ArrowRight") show(cur + 1);
        }}
      >
        <div className="lb-in">
          <div className="lb-bar">
            <span className="site-label">
              {pad(cur + 1)} / {pad(images.length)}
            </span>
            <button type="button" className="lb-btn" aria-label={c.close} onClick={close}>
              <Icon d="M6 6l12 12M18 6L6 18" />
            </button>
          </div>
          <div className="lb-stage">
            {/* eslint-disable-next-line @next/next/no-img-element -- full-size viewer image, swapped in place */}
            <img src={img.url} alt={img.alt} />
          </div>
          <div className="lb-bar">
            <span className="site-label">{img.alt}</span>
            <div className="lb-btns">
              <button
                type="button"
                className="lb-btn"
                aria-label={c.prev}
                onClick={() => show(cur - 1)}
              >
                <Icon d="M20 12H5M11 6l-6 6 6 6" />
              </button>
              <button
                type="button"
                className="lb-btn"
                aria-label={c.next}
                onClick={() => show(cur + 1)}
              >
                <Icon d="M4 12h15M13 6l6 6-6 6" />
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
