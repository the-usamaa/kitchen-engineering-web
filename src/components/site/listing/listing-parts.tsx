import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import { listingCopy } from "@/content/listing";
import { PRODUCTS_BASE, SEARCH_BASE } from "@/lib/content/paths";
import { listingHref } from "@/lib/site/listing-url";
import type { RailData } from "@/lib/site/listing-data";
import { BackIcon } from "../ui/icons";
import { BtnLabel } from "../ui/site-button";
import { WhatsAppLink } from "../ui/whatsapp-link";
import { CategoryTiles } from "./category-tiles";
import { SearchBox } from "./search-box";

const rise = (i: number) => ({ className: "rise", style: { "--i": i } as CSSProperties });

function Popular() {
  const copy = listingCopy.search;
  return (
    <div className="pop">
      {copy.popular}
      {copy.popularTerms.map((term) => (
        <Link key={term} href={listingHref(SEARCH_BASE, { q: term.toLowerCase() })}>
          {term}
        </Link>
      ))}
    </div>
  );
}

export function CatalogueHero({
  heading,
  intro,
  rail,
}: {
  heading: string;
  intro: string;
  rail: RailData;
}) {
  const stats = listingCopy.stats;
  return (
    <section className="ct-hero on-dark" aria-labelledby="ct-h">
      <div className="site-wrap">
        <div className="ct-top">
          <div>
            <span className="site-label rise" style={rise(0).style}>
              {listingCopy.catalogue.label}
            </span>
            <h1 id="ct-h" {...rise(1)}>
              {heading}
            </h1>
            {intro && (
              <p className="lede rise" style={rise(2).style}>
                {intro}
              </p>
            )}
            <div {...rise(3)}>
              <SearchBox />
              <Popular />
            </div>
          </div>
          <dl className="ct-count rise" style={rise(3).style}>
            <div>
              <dt>{stats.machines}</dt>
              <dd>{rail.total}</dd>
            </div>
            <div>
              <dt>{stats.categories}</dt>
              <dd>{rail.tiles.length}</dd>
            </div>
          </dl>
        </div>
        <div {...rise(4)}>
          <CategoryTiles
            label={listingCopy.rail.shop}
            tiles={rail.tiles}
            total={rail.total}
            mosaic={rail.mosaic}
            current="*"
          />
        </div>
      </div>
    </section>
  );
}

export type CategoryChip = { name: string; href: string; count: number; current?: boolean };

export function CategoryHero({
  name,
  description,
  image,
  count,
  chips,
  insideChips,
  totalCount,
}: {
  name: string;
  description: string | null;
  image: { url: string; alt: string } | null;
  count: number;
  chips: CategoryChip[];
  /** Sub-categories of this category, when it has any. */
  insideChips: CategoryChip[];
  totalCount: number;
}) {
  const copy = listingCopy.category;
  const chipRow = (
    items: CategoryChip[],
    label: string,
    all?: { name: string; href: string; count: number },
  ) => (
    <ul className="subcats rise" style={rise(4).style} aria-label={label}>
      {all && (
        <li>
          <Link href={all.href}>
            {all.name} <small>{all.count}</small>
          </Link>
        </li>
      )}
      {items.map((c) => (
        <li key={c.href}>
          <Link href={c.href} aria-current={c.current ? "page" : undefined}>
            {c.name} <small>{c.count || "soon"}</small>
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <section className={`ct-hero cg-hero on-dark${image ? "" : "no-art"}`} aria-labelledby="ct-h">
      <div className="site-wrap">
        <div className="ct-top">
          <div>
            <Link href={PRODUCTS_BASE} className="back rise" style={rise(0).style}>
              <BackIcon />
              {copy.back}
            </Link>
            <span className="site-label rise" style={{ ...rise(0).style, display: "flex" }}>
              {copy.label}
            </span>
            <h1 id="ct-h" className="rise" style={rise(1).style}>
              {name}
            </h1>
            {description && (
              <p className="lede rise" style={rise(2).style}>
                {description}
              </p>
            )}
            <dl className="ct-count rise" style={rise(3).style}>
              <div>
                <dt>{listingCopy.stats.machines}</dt>
                <dd>{count}</dd>
              </div>
            </dl>
          </div>
          {image && (
            <div className="cg-art rise" style={rise(2).style}>
              <i className="mk tl" aria-hidden="true" />
              <i className="mk br" aria-hidden="true" />
              <Image
                src={image.url}
                alt={image.alt || name}
                fill
                sizes="(max-width: 860px) 100vw, 45vw"
                priority
              />
            </div>
          )}
        </div>
        {insideChips.length > 0 && chipRow(insideChips, `${copy.inside} ${name}`)}
        {chipRow(chips, "Other categories", {
          name: listingCopy.rail.all,
          href: PRODUCTS_BASE,
          count: totalCount,
        })}
      </div>
    </section>
  );
}

export function SearchHero({ query }: { query: string }) {
  const copy = listingCopy.search;
  return (
    <section className="ct-hero s-hero on-dark" aria-labelledby="ct-h">
      <div className="site-wrap">
        <span className="site-label rise" style={rise(0).style}>
          {copy.label}
        </span>
        <h1 id="ct-h" className="rise" style={rise(1).style}>
          {copy.heading}
        </h1>
        <div {...rise(2)}>
          <SearchBox live defaultValue={query} />
          <Popular />
        </div>
      </div>
    </section>
  );
}

/** Rail of categories after the grid (category and search pages). */
export function MoreCategories({
  label,
  rail,
  current,
}: {
  label: string;
  rail: RailData;
  current?: string;
}) {
  return (
    <section className="more-cats" aria-label={label}>
      <div className="site-wrap">
        <CategoryTiles
          label={label}
          tiles={rail.tiles}
          total={rail.total}
          mosaic={rail.mosaic}
          current={current}
        />
      </div>
    </section>
  );
}

export function EmptyState({
  title,
  help,
  whatsappNumber,
  whatsappLabel,
  whatsappMessage,
  showAll = true,
}: {
  title: string;
  help?: string;
  whatsappNumber: string;
  whatsappLabel: string;
  whatsappMessage: string;
  showAll?: boolean;
}) {
  return (
    <div className="empty">
      <p>{title}</p>
      {help && <p className="help">{help}</p>}
      <div className="acts">
        <WhatsAppLink
          number={whatsappNumber}
          message={whatsappMessage}
          className="btn btn-primary btn-sm"
        >
          <BtnLabel>{whatsappLabel}</BtnLabel>
        </WhatsAppLink>
        {showAll && (
          <Link href={PRODUCTS_BASE} className="btn btn-ink btn-sm">
            <BtnLabel>{listingCopy.empty.all}</BtnLabel>
          </Link>
        )}
      </div>
    </div>
  );
}
