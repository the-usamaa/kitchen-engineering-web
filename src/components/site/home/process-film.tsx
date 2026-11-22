"use client";

import { useEffect, useRef } from "react";

/**
 * Full-width process film (design, fabrication, installation, handover). The captions are
 * part of the video, so there are no controls and no overlay. Muted, looping, plays only while
 * on screen; shows the poster when motion is reduced.
 */
export function ProcessFilm({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <section
      className="process-film on-dark"
      aria-label="How we build a kitchen, from design to handover"
    >
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="metadata"
        poster={poster}
        disablePictureInPicture
        controlsList="nodownload noremoteplayback"
        aria-hidden="true"
      >
        <source src={src} type="video/mp4" />
      </video>
    </section>
  );
}
