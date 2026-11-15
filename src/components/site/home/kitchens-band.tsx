import Image from "next/image";

import { Reveal } from "../ui/reveal";
import { SiteButton } from "../ui/site-button";
import { ArrowIcon } from "../ui/icons";
import { ParallaxImage } from "./parallax-image";

export function KitchensBand({
  label,
  heading,
  body,
  steps,
  cta,
  href,
  imageAlt,
}: {
  label: string;
  heading: string;
  body: string;
  steps: readonly string[];
  cta: string;
  href: string;
  imageAlt: string;
}) {
  return (
    <section className="svc on-dark" id="kitchens" aria-labelledby="svc-h">
      <ParallaxImage>
        <Image src="/home/workshop.jpg" alt={imageAlt} fill sizes="100vw" />
      </ParallaxImage>
      <div className="site-wrap">
        <Reveal className="card">
          <span className="site-label" style={{ color: "#cfcfcf" }}>
            {label}
          </span>
          <h2 className="h2" id="svc-h">
            {heading}
          </h2>
          <p>{body}</p>
          <ol className="steps">
            {steps.map((s, i) => (
              <li key={s}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {s}
              </li>
            ))}
          </ol>
          <SiteButton href={href} variant="primary" icon={<ArrowIcon />}>
            {cta}
          </SiteButton>
        </Reveal>
      </div>
    </section>
  );
}
