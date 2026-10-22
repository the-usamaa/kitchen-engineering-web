import Link from "next/link";

import { Button } from "@/components/ui/button";
import { controlClass } from "@/components/ui/form-control";

type SelectFilter = {
  name: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
};

/** Search + select filters as a plain GET form; state lives in the URL. */
export function ListFilters({
  q,
  selects,
  clearHref,
  dateRange,
}: {
  q: string;
  selects: SelectFilter[];
  clearHref: string;
  /** Adds "From"/"To" date inputs (params `from`, `to`). */
  dateRange?: { from: string; to: string };
}) {
  const active = Boolean(q || selects.some((s) => s.value) || dateRange?.from || dateRange?.to);
  return (
    <form method="get" role="search" className="flex flex-wrap items-end gap-3">
      <div className="flex min-w-56 flex-1 flex-col gap-1.5">
        <label htmlFor="list-q" className="text-sm font-medium">
          Search
        </label>
        <input
          id="list-q"
          name="q"
          type="search"
          defaultValue={q}
          className={`${controlClass} min-h-10`}
        />
      </div>
      {selects.map((select) => (
        <div key={select.name} className="flex flex-col gap-1.5">
          <label htmlFor={`list-${select.name}`} className="text-sm font-medium">
            {select.label}
          </label>
          <select
            id={`list-${select.name}`}
            name={select.name}
            defaultValue={select.value}
            className={`${controlClass} min-h-10`}
          >
            <option value="">All</option>
            {select.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      ))}
      {dateRange &&
        (["from", "to"] as const).map((name) => (
          <div key={name} className="flex flex-col gap-1.5">
            <label htmlFor={`list-${name}`} className="text-sm font-medium">
              {name === "from" ? "From" : "To"}
            </label>
            <input
              id={`list-${name}`}
              name={name}
              type="date"
              defaultValue={dateRange[name]}
              className={`${controlClass} min-h-10`}
            />
          </div>
        ))}
      <Button type="submit" variant="secondary">
        Apply
      </Button>
      {active && (
        <Link
          href={clearHref}
          className="text-primary min-h-10 content-center text-sm hover:underline"
        >
          Clear
        </Link>
      )}
    </form>
  );
}
