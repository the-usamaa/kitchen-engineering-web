"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, use, useState, useTransition, type ReactNode } from "react";

import { OVERVIEW_RANGES, type OverviewRange } from "@/lib/admin/overview";

const PendingContext = createContext<{
  range: OverviewRange;
  select: (range: OverviewRange) => void;
} | null>(null);

/**
 * Holds the range switch: the URL (?range=) stays the source of truth, the tabs move
 * immediately, and the panels dim while the server renders the new range.
 */
export function OverviewFrame({ range, children }: { range: OverviewRange; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useState(range);
  const shown = pending ? optimistic : range;

  const select = (next: OverviewRange) => {
    if (next === shown) return;
    setOptimistic(next);
    startTransition(() => router.push(`${pathname}?range=${next}`, { scroll: false }));
  };

  return (
    <PendingContext value={{ range: shown, select }}>
      <div
        aria-busy={pending || undefined}
        className={`flex flex-col gap-6 transition-opacity duration-200 ${pending ? "opacity-55" : ""}`}
      >
        {children}
      </div>
    </PendingContext>
  );
}

const LABELS: Record<OverviewRange, { short: string; long: string }> = {
  7: { short: "7D", long: "Last 7 days" },
  30: { short: "30D", long: "Last 30 days" },
  90: { short: "90D", long: "Last 90 days" },
};

export function RangeTabs() {
  const context = use(PendingContext);
  if (!context) throw new Error("RangeTabs must be inside OverviewFrame");
  const index = OVERVIEW_RANGES.indexOf(context.range);

  return (
    <div
      role="radiogroup"
      aria-label="Date range"
      className="border-border bg-surface relative grid grid-cols-3 rounded-lg border p-0.5 shadow-xs"
    >
      {/* Sliding indicator: one element translated by whole tab widths. */}
      <span
        aria-hidden
        className="bg-sidebar absolute inset-y-0.5 left-0.5 w-[calc((100%-4px)/3)] rounded-md transition-transform duration-200 ease-out"
        style={{ transform: `translateX(${index * 100}%)` }}
      />
      {OVERVIEW_RANGES.map((range) => {
        const active = range === context.range;
        return (
          <button
            key={range}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={LABELS[range].long}
            onClick={() => context.select(range)}
            className={`focus-visible:outline-primary relative z-10 min-h-8 min-w-14 rounded-md px-3 text-xs font-semibold tabular-nums transition-colors duration-200 focus-visible:outline-2 ${
              active ? "text-white" : "text-muted hover:text-foreground"
            }`}
          >
            {LABELS[range].short}
          </button>
        );
      })}
    </div>
  );
}
