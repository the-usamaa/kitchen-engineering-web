"use client";

import { useEffect, useRef } from "react";

/** Muted looping film behind a section. Shows only the poster when motion is reduced. */
export function BackgroundVideo({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (v && matchMedia("(prefers-reduced-motion: reduce)").matches) v.pause();
  }, []);
  return (
    <video
      ref={ref}
      className="svc-video"
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      poster={poster}
      aria-hidden="true"
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}
