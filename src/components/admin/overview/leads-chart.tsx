"use client";

import { useId, useMemo, useState, type KeyboardEvent } from "react";

import type { SeriesKey } from "@/lib/admin/overview";

export type ChartSeries = { key: SeriesKey; label: string; color: string; values: number[] };

/** Axis maximum split into four whole-number steps of 1, 1.5, 2, 2.5, 3, 4, 5, 6 or 8 × 10ⁿ. */
function niceMax(value: number): number {
  const raw = Math.max(1, value / 4);
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]
    .map((m) => m * magnitude)
    .find((candidate) => candidate >= raw && Number.isInteger(candidate))!;
  return step * 4;
}

/**
 * Stacked bar chart of leads per day/week. Legend chips toggle series; hover, tap or the
 * arrow keys (once focused) inspect a bar. Bars and tooltip use transforms only.
 */
export function LeadsChart({
  series,
  labels,
  tooltipLabels,
}: {
  series: ChartSeries[];
  /** Short axis labels, one per bucket. */
  labels: string[];
  /** Long labels for the tooltip ("Mon, 19 Oct" / "Week of 12 Aug"). */
  tooltipLabels: string[];
}) {
  const [hidden, setHidden] = useState<Set<SeriesKey>>(new Set());
  const [active, setActive] = useState<number | null>(null);
  const id = useId();

  const visible = series.filter((s) => !hidden.has(s.key));
  const count = labels.length;
  const stacks = useMemo(
    () =>
      Array.from({ length: count }, (_, i) =>
        visible.reduce((sum, s) => sum + (s.values[i] ?? 0), 0),
      ),
    [visible, count],
  );
  const max = niceMax(Math.max(0, ...stacks));
  const ticks = [max, (max * 3) / 4, max / 2, max / 4, 0];
  const total = stacks.reduce((a, b) => a + b, 0);
  const labelEvery = Math.ceil(count / (count > 14 ? 6 : 7));

  const toggle = (key: SeriesKey) =>
    setHidden((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      // Keep at least one series on; an empty chart reads as "no data".
      else if (series.length - next.size > 1) next.add(key);
      return next;
    });

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const step = event.key === "ArrowRight" ? 1 : -1;
      setActive((i) => Math.min(count - 1, Math.max(0, (i ?? (step > 0 ? -1 : count)) + step)));
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setActive(event.key === "Home" ? 0 : count - 1);
    } else if (event.key === "Escape") {
      setActive(null);
    }
  };

  // Tooltip anchors to the bar's centre, flipping its alignment near the edges.
  const anchor = active === null ? 0 : ((active + 0.5) / count) * 100;
  const align = anchor < 22 ? "left" : anchor > 78 ? "right" : "center";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Series">
        {series.map((s) => {
          const on = !hidden.has(s.key);
          const sum = s.values.reduce((a, b) => a + b, 0);
          return (
            <button
              key={s.key}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(s.key)}
              className={`focus-visible:outline-primary inline-flex min-h-8 items-center gap-2 rounded-full border px-3 text-xs font-medium transition-[background-color,border-color,color,opacity,transform] duration-150 ease-out focus-visible:outline-2 active:scale-[0.97] ${
                on
                  ? "border-border bg-surface text-foreground hover:border-border-strong shadow-xs"
                  : "text-subtle hover:text-muted border-border border-dashed bg-transparent"
              }`}
            >
              <span
                aria-hidden
                className={`size-2 rounded-full transition-opacity duration-150 ${on ? "" : "opacity-30"}`}
                style={{ background: s.color }}
              />
              {s.label}
              <span className={`tabular-nums ${on ? "text-muted" : ""}`}>{sum}</span>
            </button>
          );
        })}
      </div>

      <div className="flex gap-3">
        {/* Y axis */}
        <div
          aria-hidden
          className="text-subtle flex h-56 flex-col justify-between text-right text-[11px] tabular-nums sm:h-64"
        >
          {ticks.map((t, i) => (
            <span key={i} className="-my-1.5 leading-3">
              {Number.isInteger(t) ? t : ""}
            </span>
          ))}
        </div>

        <div className="relative min-w-0 flex-1">
          <div
            role="group"
            tabIndex={0}
            aria-label={`Leads chart, ${total} leads. Use left and right arrow keys to inspect each bar.`}
            aria-describedby={`${id}-live`}
            onKeyDown={onKeyDown}
            onPointerLeave={(event) => event.pointerType === "mouse" && setActive(null)}
            onBlur={() => setActive(null)}
            className="focus-visible:outline-primary relative h-56 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 sm:h-64"
          >
            {/* Gridlines */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 flex flex-col justify-between"
            >
              {ticks.map((t, i) => (
                <span
                  key={i}
                  className={`block h-px ${t === 0 ? "bg-border-strong" : "bg-chart-grid/70"}`}
                />
              ))}
            </div>

            {/* Columns */}
            <div
              className="absolute inset-0 grid"
              style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
            >
              {stacks.map((stack, i) => (
                <div
                  key={i}
                  onPointerEnter={() => setActive(i)}
                  onPointerDown={() => setActive(i)}
                  className="relative flex h-full items-end justify-center"
                >
                  <span
                    aria-hidden
                    className={`bg-surface-muted absolute inset-x-[8%] inset-y-0 rounded-sm transition-opacity duration-100 ${
                      active === i ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  <div
                    className="relative flex w-[68%] max-w-9 flex-col-reverse overflow-hidden rounded-t-[3px] transition-[height] duration-300 ease-out"
                    style={{ height: `${(stack / max) * 100}%` }}
                  >
                    {visible.map((s) =>
                      s.values[i] ? (
                        <span
                          key={s.key}
                          className="border-surface block w-full shrink-0 border-t first:border-t-0"
                          style={{ height: `${(s.values[i] / stack) * 100}%`, background: s.color }}
                        />
                      ) : null,
                    )}
                  </div>
                </div>
              ))}
            </div>

            {total === 0 && (
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="bg-surface text-muted rounded-md px-3 py-1.5 text-sm">
                  No leads in this period yet
                </p>
              </div>
            )}

            {/* Tooltip: mounted only while a bar is active, so it appears in place and then
                glides between bars (a transition never runs on the first render). */}
            {active !== null && (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 transition-transform duration-150 ease-out"
                style={{ transform: `translateX(${anchor}%)` }}
              >
                <div
                  className={`bg-sidebar absolute top-0 w-44 rounded-lg px-3 py-2.5 text-xs text-white shadow-lg transition-[opacity,translate] duration-150 ease-out starting:opacity-0 ${
                    align === "left"
                      ? "-translate-x-4"
                      : align === "right"
                        ? "-translate-x-[calc(100%_-_1rem)]"
                        : "-translate-x-1/2"
                  }`}
                >
                  <p className="text-sidebar-muted mb-1.5 font-medium">{tooltipLabels[active]}</p>
                  <ul className="flex flex-col gap-1">
                    {visible.map((s) => (
                      <li key={s.key} className="flex items-center gap-2">
                        <span
                          aria-hidden
                          className="size-2 rounded-full"
                          style={{ background: s.color }}
                        />
                        <span className="flex-1">{s.label}</span>
                        <span className="font-semibold tabular-nums">{s.values[active] ?? 0}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="border-sidebar-border mt-2 flex justify-between border-t pt-1.5 font-semibold">
                    <span>Total</span>
                    <span className="tabular-nums">{stacks[active]}</span>
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* X axis */}
          <div
            aria-hidden
            className="text-subtle mt-2 grid text-[11px]"
            style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
          >
            {labels.map((label, i) => (
              <span
                key={i}
                className={`text-center whitespace-nowrap transition-colors duration-100 ${
                  active === i ? "text-foreground font-medium" : ""
                } ${i % labelEvery === 0 ? "" : "invisible"}`}
              >
                {label}
              </span>
            ))}
          </div>

          <p id={`${id}-live`} aria-live="polite" className="sr-only">
            {active !== null
              ? `${tooltipLabels[active]}: ${visible.map((s) => `${s.label} ${s.values[active] ?? 0}`).join(", ")}. Total ${stacks[active]}.`
              : ""}
          </p>
        </div>
      </div>
    </div>
  );
}
