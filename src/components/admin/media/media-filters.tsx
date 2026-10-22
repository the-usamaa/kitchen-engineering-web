import Link from "next/link";

import { Button } from "@/components/ui/button";
import { controlClass } from "@/components/ui/form-control";

/** Plain GET form: filters live in the URL, so they work without JS and can be shared. */
export function MediaFilters({
  q,
  type,
  missingAlt,
}: {
  q: string;
  type?: "image" | "document";
  missingAlt: boolean;
}) {
  return (
    <form method="get" className="flex flex-wrap items-end gap-3" role="search">
      <div className="flex min-w-56 flex-1 flex-col gap-1.5">
        <label htmlFor="media-q" className="text-sm font-medium">
          Search
        </label>
        <input
          id="media-q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="File name, alt text or caption"
          className={`${controlClass} min-h-10`}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="media-type" className="text-sm font-medium">
          Type
        </label>
        <select
          id="media-type"
          name="type"
          defaultValue={type ?? ""}
          className={`${controlClass} min-h-10`}
        >
          <option value="">All</option>
          <option value="image">Images</option>
          <option value="document">PDFs</option>
        </select>
      </div>
      <label className="flex min-h-10 items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="missingAlt"
          value="1"
          defaultChecked={missingAlt}
          className="accent-primary size-4"
        />
        Missing alt text
      </label>
      <Button type="submit" variant="secondary">
        Apply
      </Button>
      {(q || type || missingAlt) && (
        <Link
          href="/admin/media"
          className="text-primary min-h-10 content-center text-sm hover:underline"
        >
          Clear
        </Link>
      )}
    </form>
  );
}
