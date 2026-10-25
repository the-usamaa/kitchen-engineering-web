import Link from "next/link";
import type { ReactNode } from "react";

import { Icon, type IconName } from "@/components/admin/icons";
import { percentChange } from "@/lib/admin/overview";

/** A titled dashboard panel; `action` sits top-right (usually a "View all" link). */
export function Panel({
  title,
  description,
  action,
  className = "",
  children,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className={`border-border bg-surface flex min-w-0 flex-col gap-5 rounded-xl border p-5 shadow-xs sm:p-6 ${className}`}
    >
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold tracking-tight">{title}</h2>
          {description && <p className="text-muted mt-0.5 text-sm">{description}</p>}
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

export function PanelLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group/link text-muted hover:text-primary inline-flex shrink-0 items-center gap-1 text-sm font-medium transition-colors duration-150"
    >
      {children}
      <Icon
        name="arrowRight"
        className="size-4 transition-transform duration-150 ease-out group-hover/link:translate-x-0.5"
      />
    </Link>
  );
}

/** Up/down change against the previous period. "New" when there was nothing before. */
export function Delta({ current, previous }: { current: number; previous: number }) {
  const change = percentChange(current, previous);
  if (change === null) {
    return (
      <span className="bg-primary-surface text-primary rounded-full px-1.5 py-0.5 text-[11px] font-semibold">
        New
      </span>
    );
  }
  const flat = Math.abs(change) < 0.005;
  const up = change > 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
        flat
          ? "bg-surface-muted text-muted"
          : up
            ? "bg-success-surface text-success"
            : "bg-danger-surface text-danger"
      }`}
    >
      {!flat && <Icon name={up ? "arrowUp" : "arrowDown"} className="size-3" strokeWidth={2} />}
      {flat ? "0%" : `${Math.round(Math.abs(change) * 100)}%`}
      <span className="sr-only">{flat ? "no change" : up ? "increase" : "decrease"}</span>
    </span>
  );
}

/** Tiny area chart; purely decorative (the number above it is the data). */
export function Sparkline({
  values,
  tone = "accent",
}: {
  values: number[];
  tone?: "accent" | "steel";
}) {
  const width = 120;
  const height = 32;
  const max = Math.max(1, ...values);
  const step = values.length > 1 ? width / (values.length - 1) : width;
  const points = values.map((v, i) => [i * step, height - 2 - (v / max) * (height - 4)] as const);
  const line = points
    .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join("");
  const color = tone === "accent" ? "var(--chart-1)" : "var(--chart-2)";
  const gradient = `spark-${tone}`;

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className="h-8 w-full overflow-visible"
    >
      <defs>
        <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line}L${width},${height}L0,${height}Z`} fill={`url(#${gradient})`} />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function KpiCard({
  href,
  label,
  icon,
  value,
  previous,
  series,
  periodLabel,
  tone,
}: {
  href: string;
  label: string;
  icon: IconName;
  value: number;
  previous: number;
  series: number[];
  periodLabel: string;
  tone?: "accent" | "steel";
}) {
  return (
    <Link
      href={href}
      className="group/kpi border-border bg-surface hover:border-border-strong focus-visible:outline-primary flex min-w-0 flex-col gap-3 rounded-xl border p-4 shadow-xs transition-[border-color,box-shadow,transform] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.99] sm:p-5 [@media(hover:hover)]:hover:shadow-sm"
    >
      <div className="text-muted flex items-center gap-2 text-sm">
        <span className="bg-surface-muted group-hover/kpi:text-primary hidden size-7 shrink-0 items-center justify-center rounded-md transition-colors duration-150 sm:flex">
          <Icon name={icon} className="size-4" />
        </span>
        <span className="truncate">{label}</span>
      </div>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="text-2xl font-semibold tracking-tight tabular-nums sm:text-[28px]">
          {value.toLocaleString("en-PK")}
        </span>
        <Delta current={value} previous={previous} />
      </div>
      <Sparkline values={series} tone={tone} />
      <p className="text-subtle -mt-1 text-xs">
        vs {previous.toLocaleString("en-PK")}
        <span className="hidden sm:inline"> {periodLabel}</span>
        <span className="sm:hidden"> prior period</span>
      </p>
    </Link>
  );
}
