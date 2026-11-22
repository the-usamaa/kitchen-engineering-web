import Link from "next/link";

import { listingCopy } from "@/content/listing";
import { listingHref, type ListingState } from "@/lib/site/listing-url";
import "./pagination.css";

/** Previous / numbered / next links; real URLs so every page is crawlable. Hidden for one page. */
export function Pagination({
  base,
  state,
  hrefFor,
  page,
  pageCount,
}: {
  /** Listing pages: base path and filter state. Archives with their own URLs pass `hrefFor`. */
  base?: string;
  state?: ListingState;
  hrefFor?: (page: number) => string;
  page: number;
  pageCount: number;
}) {
  if (pageCount <= 1) return null;
  const copy = listingCopy.pagination;
  const href = (n: number) =>
    hrefFor ? hrefFor(n) : listingHref(base ?? "", { ...(state as ListingState), page: n });
  // First, last and the pages around the current one; gaps become an ellipsis.
  const shown = Array.from({ length: pageCount }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === pageCount || Math.abs(n - page) <= 1,
  );
  return (
    <nav className="pager" aria-label={copy.label}>
      {page > 1 ? (
        <Link href={href(page - 1)} rel="prev" className="step">
          {copy.prev}
        </Link>
      ) : (
        <span className="step off">{copy.prev}</span>
      )}
      <ol>
        {shown.map((n, i) => (
          <li key={n}>
            {i > 0 && n - shown[i - 1] > 1 && <span className="gap">…</span>}
            <Link
              href={href(n)}
              aria-current={n === page ? "page" : undefined}
              aria-label={copy.page(n)}
            >
              {n}
            </Link>
          </li>
        ))}
      </ol>
      {page < pageCount ? (
        <Link href={href(page + 1)} rel="next" className="step">
          {copy.next}
        </Link>
      ) : (
        <span className="step off">{copy.next}</span>
      )}
    </nav>
  );
}
