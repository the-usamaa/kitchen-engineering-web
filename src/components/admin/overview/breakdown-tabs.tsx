"use client";

import { useId, useState } from "react";

export type BreakdownTab = {
  key: string;
  label: string;
  empty: string;
  rows: { label: string; n: number; mono?: boolean }[];
};

/** Where leads come from, switchable between sources, pages and enquiry type. */
export function BreakdownTabs({ tabs }: { tabs: BreakdownTab[] }) {
  const [activeKey, setActiveKey] = useState(tabs[0]?.key);
  const id = useId();
  const index = Math.max(
    0,
    tabs.findIndex((t) => t.key === activeKey),
  );
  const tab = tabs[index];
  const max = Math.max(1, ...tab.rows.map((r) => r.n));
  const total = tab.rows.reduce((a, r) => a + r.n, 0);

  return (
    <div className="flex flex-col gap-4">
      <div
        role="tablist"
        aria-label="Breakdown"
        className="bg-surface-muted relative grid rounded-lg p-0.5"
        style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
          const next = (index + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
          setActiveKey(tabs[next].key);
          document.getElementById(`${id}-tab-${next}`)?.focus();
        }}
      >
        <span
          aria-hidden
          className="bg-surface absolute inset-y-0.5 left-0.5 rounded-md shadow-xs transition-transform duration-200 ease-out"
          style={{
            width: `calc((100% - 4px) / ${tabs.length})`,
            transform: `translateX(${index * 100}%)`,
          }}
        />
        {tabs.map((t, i) => (
          <button
            key={t.key}
            id={`${id}-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-controls={`${id}-panel`}
            tabIndex={i === index ? 0 : -1}
            onClick={() => setActiveKey(t.key)}
            className={`focus-visible:outline-primary relative z-10 min-h-8 rounded-md px-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 ${
              i === index ? "text-foreground" : "text-muted hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${index}`}>
        {tab.rows.length === 0 ? (
          <p className="text-muted py-8 text-center text-sm">{tab.empty}</p>
        ) : (
          <ol className="flex flex-col gap-1.5">
            {tab.rows.map((row) => (
              <li key={row.label} className="relative flex min-h-9 items-center gap-3 px-3 text-sm">
                <span
                  aria-hidden
                  className="bg-primary-surface absolute inset-y-0 left-0 rounded-md"
                  style={{ width: `${Math.max(2, (row.n / max) * 100)}%` }}
                />
                <span
                  className={`relative min-w-0 flex-1 truncate ${row.mono ? "font-mono text-xs" : ""}`}
                  title={row.label}
                >
                  {row.label}
                </span>
                <span className="relative font-semibold tabular-nums">{row.n}</span>
                <span className="text-subtle relative w-10 text-right text-xs tabular-nums">
                  {total ? Math.round((row.n / total) * 100) : 0}%
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
