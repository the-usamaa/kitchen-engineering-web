"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { CATALOGUE_SORTS, type CatalogueSort } from "@/config/constants";
import { listingCopy } from "@/content/listing";
import { listingHref, type ListingState } from "@/lib/site/listing-url";
import { ChevronIcon } from "../ui/icons";

export type FilterChip = { slug: string; name: string; count: number };

/** Slim bar under the hero: result count, optional category chips (search), sort. Sticks under the header. */
export function FilterBar({
  base,
  state,
  total,
  summary,
  chips,
  chipsAll,
  categories,
}: {
  base: string;
  state: ListingState & { sort: CatalogueSort };
  total: number;
  /** e.g. “espresso” in `3 machines for “espresso”`; omit for a plain count. */
  summary?: string;
  chips?: FilterChip[];
  chipsAll?: number;
  /** Category dropdown; choosing one opens that category's page. */
  categories?: { name: string; href: string; count: number }[];
}) {
  const router = useRouter();
  const copy = listingCopy.bar;
  const filtered = Boolean(state.category) || state.sort !== "featured";
  const keepQuery = { q: state.q };

  return (
    <div className="fbar" role="region" aria-label={copy.region}>
      <div className="site-wrap">
        <p className="res" aria-live="polite">
          <b>{total}</b> {copy.count(total)}
          {summary ? ` ${summary}` : ""}
        </p>
        {chips && chips.length > 0 && (
          <nav className="chips-f" aria-label={copy.category}>
            <Link
              href={listingHref(base, { ...keepQuery, sort: state.sort })}
              aria-current={state.category ? undefined : "true"}
              scroll={false}
            >
              {copy.all} <small>{chipsAll ?? total}</small>
            </Link>
            {chips.map((c) => (
              <Link
                key={c.slug}
                href={listingHref(base, { ...keepQuery, category: c.slug, sort: state.sort })}
                aria-current={state.category === c.slug ? "true" : undefined}
                scroll={false}
              >
                {c.name} <small>{c.count}</small>
              </Link>
            ))}
          </nav>
        )}
        {categories && categories.length > 0 && (
          <label className="pill">
            <span className="sr-only">{copy.category}</span>
            <select
              value=""
              aria-label={copy.category}
              onChange={(e) => e.target.value && router.push(e.target.value)}
            >
              <option value="">{copy.allCategories}</option>
              {categories.map((c) => (
                <option key={c.href} value={c.href}>
                  {c.name} ({c.count})
                </option>
              ))}
            </select>
            <ChevronIcon className="chev" size={12} />
          </label>
        )}
        <label className={state.sort !== "featured" ? "pill on" : "pill"}>
          <span className="sr-only">{copy.sort}</span>
          <select
            value={state.sort}
            aria-label={copy.sort}
            onChange={(e) =>
              router.push(
                listingHref(base, { ...state, sort: e.target.value as CatalogueSort, page: 1 }),
                {
                  scroll: false,
                },
              )
            }
          >
            {CATALOGUE_SORTS.filter((s) => s !== "category" || state.sort === "category").map(
              (s) => (
                <option key={s} value={s}>
                  {copy.sorts[s]}
                </option>
              ),
            )}
          </select>
          <ChevronIcon className="chev" size={12} />
        </label>
        {filtered && (
          <Link className="clear" href={listingHref(base, keepQuery)} scroll={false}>
            {copy.clear}
          </Link>
        )}
      </div>
    </div>
  );
}
