"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

let observer: IntersectionObserver | null = null;

function getObserver() {
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            observer?.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -80px 0px" },
    );
  }
  return observer;
}

/** Fades its content up once when scrolled into view. Visible without JS or IntersectionObserver. */
export function Reveal({
  children,
  className,
  style,
  delay,
  as: Tag = "div",
  data,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  delay?: number;
  as?: "div" | "ol" | "section";
  /** Extra data-* attributes, e.g. `{ "data-ke-steps": "" }`. */
  data?: Record<`data-${string}`, string>;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("in");
      return;
    }
    const io = getObserver();
    io.observe(el);
    return () => io.unobserve(el);
  }, []);
  const Component = Tag as "div";
  return (
    <Component
      ref={ref as React.RefObject<HTMLDivElement>}
      data-reveal=""
      {...data}
      className={className}
      style={{ ...style, ...(delay ? ({ "--d": `${delay}ms` } as CSSProperties) : {}) }}
    >
      {children}
    </Component>
  );
}
