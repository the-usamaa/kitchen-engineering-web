"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import { Reveal } from "../ui/reveal";

export type Reel = { quote: string; who: string; role: string; poster: string; video?: string };

function ReelCard({ r, play, pause }: { r: Reel; play: string; pause: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) void v.play();
    else v.pause();
  };
  return (
    <li className={`reel${on ? " playing" : ""}`}>
      <figure style={{ margin: 0 }}>
        {r.video ? (
          <video
            ref={ref}
            src={r.video}
            poster={r.poster}
            playsInline
            preload="none"
            onPlay={() => setOn(true)}
            onPause={() => setOn(false)}
            onEnded={() => setOn(false)}
          />
        ) : (
          <Image src={r.poster} alt="" fill sizes="340px" />
        )}
        {r.video && (
          <button
            type="button"
            className="reel-play"
            onClick={toggle}
            aria-label={`${on ? pause : play}: ${r.who}`}
          >
            <i aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M7 4l13 8-13 8z" />
              </svg>
            </i>
          </button>
        )}
        <figcaption>
          <blockquote>“{r.quote}”</blockquote>
          <cite>
            {r.who} · {r.role}
          </cite>
        </figcaption>
      </figure>
    </li>
  );
}

/** Vertical testimonial cards in a swipeable rail; a card plays inline when it has a video. */
export function Reels({
  label,
  heading,
  play,
  pause,
  items,
}: {
  label: string;
  heading: string;
  play: string;
  pause: string;
  items: Reel[];
}) {
  return (
    <section className="reels" aria-labelledby="reels-h">
      <div className="site-wrap">
        <Reveal className="sec-head">
          <div>
            <span className="site-label">{label}</span>
            <h2 className="h2" id="reels-h">
              {heading}
            </h2>
          </div>
        </Reveal>
      </div>
      <ul className="reel-rail" tabIndex={0} aria-label={heading}>
        {items.map((r) => (
          <ReelCard key={r.quote} r={r} play={play} pause={pause} />
        ))}
      </ul>
    </section>
  );
}
