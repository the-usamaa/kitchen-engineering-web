import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { KIT_CARD_AFTER, listingCopy } from "@/content/listing";
import type { ListingCard } from "@/lib/site/listing-data";
import { ArrowIcon } from "../ui/icons";
import { BtnLabel } from "../ui/site-button";
import { KitCard } from "./kit-card";

const SIZES = "(max-width: 860px) 50vw, (max-width: 1080px) 33vw, 24vw";

/** Wraps each search word found in the text in <mark>. */
function Marked({ text, words }: { text: string; words: string[] }) {
  const usable = words.filter((w) => w.length > 1);
  if (usable.length === 0) return text;
  const escaped = usable.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const parts = text.split(new RegExp(`(${escaped.join("|")})`, "gi"));
  return parts.map((part, i) => (i % 2 === 1 ? <mark key={i}>{part}</mark> : part));
}

function Card({
  card,
  words,
  priority,
}: {
  card: ListingCard;
  words: string[];
  priority: boolean;
}) {
  return (
    <Link href={card.href} className="prod" data-cursor="">
      <div className="img">
        {card.badge && <span className="badge">{card.badge}</span>}
        {card.image && (
          <Image src={card.image.url} alt={card.image.alt} fill sizes={SIZES} priority={priority} />
        )}
        {card.hover && <Image className="alt" src={card.hover} alt="" fill sizes={SIZES} />}
        <span className="view" aria-hidden="true">
          <span className="btn btn-light">
            <BtnLabel>{listingCopy.card.view}</BtnLabel>
            <ArrowIcon />
          </span>
        </span>
      </div>
      <h3>
        <Marked text={card.title} words={words} />
      </h3>
      {card.meta && <div className="meta">{card.meta}</div>}
      <div className="price">
        {card.price ?? <span className="po">{listingCopy.card.priceOnRequest}</span>}
      </div>
    </Link>
  );
}

/** The product grid with the kitchen-build card after the eighth machine (or the last one). */
export function ProductGrid({
  cards,
  whatsappNumber,
  words = [],
  empty,
  after,
}: {
  cards: ListingCard[];
  whatsappNumber: string;
  words?: string[];
  empty: ReactNode;
  /** Rendered under the grid (pagination). */
  after?: ReactNode;
}) {
  if (cards.length === 0)
    return (
      <section className="ct-grid" aria-label="Equipment">
        <div className="site-wrap">{empty}</div>
      </section>
    );
  const kitAt = Math.min(KIT_CARD_AFTER, cards.length);
  return (
    <section className="ct-grid" aria-label="Equipment">
      <div className="site-wrap">
        <div className="prods">
          {cards.flatMap((card, i) => [
            <Card key={card.id} card={card} words={words} priority={i < 4} />,
            ...(i + 1 === kitAt ? [<KitCard key="kit" whatsappNumber={whatsappNumber} />] : []),
          ])}
        </div>
        {after}
      </div>
    </section>
  );
}
