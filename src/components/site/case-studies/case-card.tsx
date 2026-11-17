import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import { ArrowIcon } from "../ui/icons";

export type CaseCardData = {
  href: string;
  title: string;
  industry: string | null;
  location: string | null;
  image: { url: string; alt: string } | null;
};

/** Photo-first card: the image fills it, one label and the title sit on top. */
export function CaseCard({
  card,
  index,
  span,
  tall,
  sizes,
  priority,
}: {
  card: CaseCardData;
  index?: number;
  span?: number;
  tall?: boolean;
  sizes: string;
  priority?: boolean;
}) {
  const area = card.location?.split(",")[0];
  const label = [card.industry, area].filter(Boolean).join(" · ");
  const style = {
    ...(span ? { "--span": span } : {}),
    ...(tall ? { "--h": "clamp(360px, 42vw, 640px)" } : {}),
  } as CSSProperties;
  return (
    <Link
      href={card.href}
      className="cs-card"
      style={style}
      data-cursor=""
      aria-label={[card.title, label].filter(Boolean).join(", ")}
    >
      {card.image && (
        <Image src={card.image.url} alt={card.image.alt} fill sizes={sizes} priority={priority} />
      )}
      <i className="mk" style={{ top: -1, left: -1 }} />
      {index !== undefined && (
        <span className="cs-n site-label">{String(index + 1).padStart(2, "0")}</span>
      )}
      <span className="cs-go" aria-hidden="true">
        <ArrowIcon />
      </span>
      <div className="cs-t">
        {label && <span className="site-label">{label}</span>}
        <h3>{card.title}</h3>
      </div>
    </Link>
  );
}
