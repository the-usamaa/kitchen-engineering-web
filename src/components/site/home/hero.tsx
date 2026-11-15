import { preload } from "react-dom";

import { splitWords } from "@/lib/site/motion";
import { SiteButton } from "../ui/site-button";

export function Hero({
  line,
  shop,
  build,
  shopHref,
  buildHref,
}: {
  line: string;
  shop: string;
  build: string;
  shopHref: string;
  buildHref: string;
}) {
  // The poster is the LCP element, not the film.
  preload("/home/hero.jpg", { as: "image", fetchPriority: "high" });
  const words = splitWords(line);
  return (
    <section className="hero on-dark" id="hero" aria-labelledby="hero-h">
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/home/hero.jpg"
        aria-hidden="true"
      >
        <source src="/home/intro.mp4" type="video/mp4" />
      </video>
      <div className="frame" aria-hidden="true">
        <i className="mk tl" />
        <i className="mk br" />
      </div>
      <div className="hero-body">
        <h1 id="hero-h">
          {words.map((w, i) => (
            <span key={i}>
              <span className="w">
                <span style={{ "--i": i } as React.CSSProperties}>{w}</span>
              </span>
              {i < words.length - 1 ? " " : null}
            </span>
          ))}
        </h1>
        <div className="ctas">
          <SiteButton href={shopHref} variant="light">
            {shop}
          </SiteButton>
          <SiteButton href={buildHref} variant="ghost">
            {build}
          </SiteButton>
        </div>
      </div>
    </section>
  );
}
