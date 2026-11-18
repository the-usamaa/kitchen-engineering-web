"use client";

import Image from "next/image";
import { useState } from "react";

import type { VideoSource } from "@/lib/content/video";

/** Poster with a play button; the player is only loaded once someone asks for it. */
export function TestimonialVideo({
  source,
  poster,
  title,
  playLabel,
}: {
  source: VideoSource;
  poster: { url: string; alt: string } | null;
  title: string;
  playLabel: string;
}) {
  const [on, setOn] = useState(false);
  return (
    <div className="cs-tv">
      {on ? (
        source.kind === "file" ? (
          <video
            src={source.src}
            poster={poster?.url}
            controls
            autoPlay
            playsInline
            title={title}
          />
        ) : (
          <iframe
            src={`${source.embed}${source.embed.includes("?") ? "&" : "?"}autoplay=1`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        )
      ) : (
        <button type="button" onClick={() => setOn(true)} aria-label={playLabel}>
          {poster && (
            <Image src={poster.url} alt={poster.alt} fill sizes="(max-width: 900px) 100vw, 58vw" />
          )}
          <span className="play" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
