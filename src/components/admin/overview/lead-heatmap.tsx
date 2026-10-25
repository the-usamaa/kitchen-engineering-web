"use client";

import { useState } from "react";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const hourLabel = (h: number) => `${h % 12 || 12}${h < 12 ? " am" : " pm"}`;

/**
 * When leads arrive: weekday × hour in Pakistan time. Hovering or tapping a cell names it
 * in the header readout instead of a floating tooltip, which keeps a dense grid calm.
 */
export function LeadHeatmap({ grid }: { grid: number[][] }) {
  const [active, setActive] = useState<{ day: number; hour: number } | null>(null);
  const max = Math.max(0, ...grid.flat());
  const total = grid.flat().reduce((a, b) => a + b, 0);

  let peak = { day: 0, hour: 0, n: 0 };
  grid.forEach((row, day) =>
    row.forEach((n, hour) => {
      if (n > peak.n) peak = { day, hour, n };
    }),
  );

  const readout = active
    ? `${DAY_NAMES[active.day]}, ${hourLabel(active.hour)}–${hourLabel((active.hour + 1) % 24)}`
    : null;
  const activeCount = active ? grid[active.day][active.hour] : 0;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-muted min-h-5 text-sm" aria-live="polite">
        {readout ? (
          <>
            <span className="text-foreground font-medium">{readout}</span> ·{" "}
            <span className="tabular-nums">{activeCount}</span> lead{activeCount === 1 ? "" : "s"}
          </>
        ) : total ? (
          <>
            Busiest:{" "}
            <span className="text-foreground font-medium">
              {DAY_NAMES[peak.day]}s around {hourLabel(peak.hour)}
            </span>
          </>
        ) : (
          "No leads in this period yet"
        )}
      </p>

      <div className="flex gap-2" onPointerLeave={() => setActive(null)}>
        <div aria-hidden className="text-subtle grid grid-rows-7 gap-[3px] text-[11px]">
          {DAYS.map((d) => (
            <span key={d} className="flex items-center leading-none">
              {d}
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div
            role="grid"
            aria-label="Leads by weekday and hour, Pakistan time"
            className="grid grid-rows-7 gap-[3px]"
          >
            {grid.map((row, day) => (
              <div key={day} role="row" className="grid grid-cols-24 gap-[3px]">
                {row.map((n, hour) => {
                  const level = max ? n / max : 0;
                  const isActive = active?.day === day && active.hour === hour;
                  return (
                    <span
                      key={hour}
                      role="gridcell"
                      aria-label={`${DAY_NAMES[day]} ${hourLabel(hour)}: ${n}`}
                      onPointerEnter={() => setActive({ day, hour })}
                      onPointerDown={() => setActive({ day, hour })}
                      className={`aspect-square min-h-2 rounded-[3px] transition-shadow duration-100 ${
                        isActive ? "ring-foreground ring-2 ring-offset-1" : ""
                      }`}
                      style={{
                        background: n
                          ? `color-mix(in oklab, var(--chart-1) ${Math.round(18 + level * 82)}%, var(--chart-track))`
                          : "var(--chart-track)",
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
          <div aria-hidden className="text-subtle mt-2 grid grid-cols-4 text-[11px]">
            {[0, 6, 12, 18].map((h) => (
              <span key={h}>{hourLabel(h)}</span>
            ))}
          </div>
        </div>
      </div>

      <div aria-hidden className="text-subtle flex items-center justify-end gap-1.5 text-[11px]">
        Fewer
        {[0, 0.25, 0.5, 0.75, 1].map((l) => (
          <span
            key={l}
            className="size-2.5 rounded-[2px]"
            style={{
              background: l
                ? `color-mix(in oklab, var(--chart-1) ${Math.round(18 + l * 82)}%, var(--chart-track))`
                : "var(--chart-track)",
            }}
          />
        ))}
        More
      </div>
    </div>
  );
}
