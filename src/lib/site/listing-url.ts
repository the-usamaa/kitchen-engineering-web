import { CATALOGUE_SORTS, type CatalogueSort } from "@/config/constants";

export const MAX_SEARCH_LENGTH = 80;

type Param = string | string[] | undefined;
const one = (value: Param) => (Array.isArray(value) ? value[0] : value);

/** `?sort=` → a known sort, else the default. */
export function sortParam(value: Param): CatalogueSort {
  const v = one(value);
  return CATALOGUE_SORTS.find((s) => s === v) ?? "featured";
}

/** `?q=` → trimmed text no longer than the search box allows. */
export function queryParam(value: Param): string {
  return (one(value) ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_SEARCH_LENGTH);
}

export type ListingState = { q?: string; category?: string; sort?: CatalogueSort; page?: number };

/** A listing URL carrying only non-default state, so every state has one address. */
export function listingHref(base: string, state: ListingState = {}): string {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.category) params.set("category", state.category);
  if (state.sort && state.sort !== "featured") params.set("sort", state.sort);
  if (state.page && state.page > 1) params.set("page", String(state.page));
  const query = params.toString();
  return query ? `${base}?${query}` : base;
}
