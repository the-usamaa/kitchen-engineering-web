"use client";

import { type ElementType, type ReactNode, useEffect, useRef } from "react";

let observer: IntersectionObserver | null = null;
function observe(el: Element) {
  if (!("IntersectionObserver" in window)) {
    el.classList.add("in");
    return () => {};
  }
  observer ??= new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        observer?.unobserve(entry.target);
      }),
    { rootMargin: "0px 0px -80px 0px" },
  );
  observer.observe(el);
  return () => observer?.unobserve(el);
}

type RevealProps = {
  as?: ElementType;
  /** Stagger delay in ms. */
  delay?: number;
  className?: string;
  children: ReactNode;
} & Record<string, unknown>;

/** Fades and lifts its content in once, the first time it scrolls into view. */
export function Reveal({ as: Tag = "div", delay, className, children, ...rest }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => (ref.current ? observe(ref.current) : undefined), []);
  return (
    <Tag ref={ref} data-reveal="" className={className} style={delay ? { "--d": `${delay}ms` } : undefined} {...rest}>
      {children}
    </Tag>
  );
}
