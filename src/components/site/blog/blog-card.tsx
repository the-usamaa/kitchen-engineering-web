import Image from "next/image";
import Link from "next/link";

import { ArrowIcon } from "../ui/icons";

export type BlogCardData = {
  href: string;
  title: string;
  excerpt: string | null;
  category: string | null;
  dateLabel: string | null;
  image: { url: string; alt: string } | null;
};

/** Photo on top, then label, title and a two-line excerpt. `lead` makes the wide featured version. */
export function BlogCard({
  card,
  lead,
  sizes,
  priority,
}: {
  card: BlogCardData;
  lead?: boolean;
  sizes: string;
  priority?: boolean;
}) {
  return (
    <Link href={card.href} className={lead ? "bl-card lead" : "bl-card"} data-cursor="">
      <span className="ph">
        {card.image && (
          <Image src={card.image.url} alt={card.image.alt} fill sizes={sizes} priority={priority} />
        )}
      </span>
      <span className="t">
        <span className="site-label sq">
          {[card.category, card.dateLabel].filter(Boolean).join(" · ")}
        </span>
        <h3>{card.title}</h3>
        {card.excerpt && <p>{card.excerpt}</p>}
        <span className="go" aria-hidden="true">
          <ArrowIcon />
        </span>
      </span>
    </Link>
  );
}
