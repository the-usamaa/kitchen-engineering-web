import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { responsiveSrcSet } from "@/lib/media/image-loader";
import { MOBILE_ART, MOBILE_ART_QUERY } from "@/lib/media/mobile-art";
import { BtnLabel, btnClass } from "../ui/site-button";
import { Reveal } from "../ui/reveal";
import { WhatsAppLink } from "../ui/whatsapp-link";
import type { Crumb } from "./types";
import "./pages.css";

/** Headline parts: [before, highlighted, after]. The middle word is set in crimson. */
export function Headline({ parts }: { parts: readonly [string, string, string] }) {
  return (
    <>
      {parts[0]}
      <span className="hl">{parts[1]}</span>
      {parts[2]}
    </>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <span className="site-label">{children}</span>;
}

/** Full-width photo hero with scrim and fire glow. Photo is live text-free; copy sits on top. */
export function PageHero({
  image,
  mobileImage,
  alt,
  breadcrumbs,
  title,
  lede,
  short,
  children,
}: {
  image: string;
  /** Portrait version for phones (see lib/media/mobile-art.ts); defaults to the map's entry. */
  mobileImage?: string;
  alt: string;
  breadcrumbs: Crumb[];
  title: ReactNode;
  lede: string;
  short?: boolean;
  children?: ReactNode;
}) {
  const mobile = mobileImage ?? MOBILE_ART[image];
  return (
    <section className={short ? "pg-hero short on-dark" : "pg-hero on-dark"}>
      {mobile ? (
        <picture>
          <source media={MOBILE_ART_QUERY} srcSet={responsiveSrcSet(mobile)} sizes="100vw" />
          <img
            className="pg-hero-img pg-hero-pic"
            src={image}
            srcSet={responsiveSrcSet(image)}
            sizes="100vw"
            alt={alt}
            fetchPriority="high"
            decoding="async"
          />
        </picture>
      ) : (
        <Image className="pg-hero-img" src={image} alt={alt} fill priority sizes="100vw" />
      )}
      <canvas className="ke-grid" aria-hidden="true" />
      <div className="site-wrap">
        <nav aria-label="Breadcrumb" className="pg-crumbs">
          {breadcrumbs.map((c, i) => (
            <span key={c.path}>
              {i > 0 && <span aria-hidden="true">/ </span>}
              {i === breadcrumbs.length - 1 ? (
                <span aria-current="page">{c.name}</span>
              ) : (
                <Link href={c.path}>{c.name}</Link>
              )}
            </span>
          ))}
        </nav>
        <h1 className="ke-words" data-ke-in>
          {title}
        </h1>
        <p className="pg-lede">{lede}</p>
        {children}
      </div>
    </section>
  );
}

/** Closing band: photo, heading, WhatsApp button plus one secondary link. */
export function CtaBand({
  image,
  label,
  heading,
  lede,
  whatsappNumber,
  whatsappMessage,
  secondary,
  position = "50% 12%",
}: {
  image: string;
  label: string;
  heading: string;
  lede: string;
  whatsappNumber: string;
  whatsappMessage: string;
  secondary?: { label: string; href: string };
  /** CSS object-position for the photo: keeps heads in frame in the taller band. */
  position?: string;
}) {
  return (
    <section className="pg-cta on-dark">
      <Image
        className="pg-cta-img"
        src={image}
        alt=""
        fill
        sizes="100vw"
        style={{ objectPosition: position }}
      />
      <span className="ke-sweep" aria-hidden="true" />
      <div className="site-wrap">
        <Reveal>
          <Label>{label}</Label>
          <h2
            className="h2 pg-head"
            style={{ fontSize: "clamp(30px,3.6vw,54px)", maxWidth: "16ch" }}
          >
            {heading}
          </h2>
          <p className="pg-lede">{lede}</p>
          <div className="pg-row">
            <WhatsAppLink
              id="wa-big"
              number={whatsappNumber}
              message={whatsappMessage}
              className={btnClass("primary")}
            >
              <BtnLabel>Message us on WhatsApp</BtnLabel>
            </WhatsAppLink>
            {secondary && (
              <Link href={secondary.href} className={btnClass("ghost")}>
                <BtnLabel>{secondary.label}</BtnLabel>
              </Link>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** Five-step numbered process on a dark band. */
export function Steps({ items }: { items: readonly { title: string; text: string }[] }) {
  return (
    <Reveal as="ol" className="pg-steps" data={{ "data-ke-steps": "" }}>
      {items.map((s, i) => (
        <li key={s.title} className="pg-step">
          <div className="n">{String(i + 1).padStart(2, "0")}</div>
          <h3>{s.title}</h3>
          <p>{s.text}</p>
        </li>
      ))}
    </Reveal>
  );
}

/** Figure with two crimson corner marks. */
export function MarkedFigure({
  src,
  alt,
  caption,
  width = 1400,
  height = 782,
  sizes,
}: {
  src: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
  sizes: string;
}) {
  return (
    <figure className="pg-fig ke-wipe" data-ke-in>
      <i className="mk tl" aria-hidden="true" />
      <i className="mk br" aria-hidden="true" />
      <Image src={src} alt={alt} width={width} height={height} sizes={sizes} />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
