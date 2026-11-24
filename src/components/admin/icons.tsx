import type { SVGProps } from "react";

/**
 * Admin icon set: 20px grid, 1.5 stroke, currentColor. Kept inline (no icon package) so the
 * dashboard ships no extra JS and every icon shares one visual weight.
 */
const PATHS = {
  dashboard: "M3.5 3.5h5.5v7H3.5zM11 3.5h5.5v4H11zM11 9.5h5.5v7H11zM3.5 12.5h5.5v4H3.5z",
  pages: "M5 2.75h6.5L15 6.25v11H5zM11.5 2.75v3.5H15M7.75 10h4.5M7.75 13h4.5",
  caseStudies: "M3 6.5h14v10H3zM7 6.5V4.25h6V6.5M3 10.5h14",
  testimonials: "M3.5 4h13v9H9l-3.5 3v-3h-2zM7 7.25h6M7 9.75h3.5",
  blog: "M4 3.5h12v13H4zM7 7h6M7 10h6M7 13h3.5",
  products: "M10 2.75 16.5 6v8L10 17.25 3.5 14V6zM3.5 6 10 9.25 16.5 6M10 9.25v8",
  categories: "M3.5 3.5h5v5h-5zM11.5 3.5h5v5h-5zM3.5 11.5h5v5h-5zM11.5 11.5h5v5h-5z",
  media:
    "M3 4h14v12H3zM3 13l4-4 3 3 2.5-2.5L17 14M12.5 6.25a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z",
  enquiries: "M3 5h14v10H3zM3 5.5l7 5 7-5",
  leadEvents:
    "M6.5 3h-2A1.5 1.5 0 0 0 3 4.5C3 11.4 8.6 17 15.5 17a1.5 1.5 0 0 0 1.5-1.5v-2l-3.5-1.5-1.75 1.75a8 8 0 0 1-4.5-4.5L9 7.5z",
  settings:
    "M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM16.25 10l1.25-1-1.5-2.6-1.5.55a5.6 5.6 0 0 0-1.6-.95L12.6 4.5h-3l-.3 1.5a5.6 5.6 0 0 0-1.6.95L6.2 6.4 4.7 9l1.25 1-1.25 1 1.5 2.6 1.5-.55c.47.4 1 .72 1.6.95l.3 1.5h3l.3-1.5c.6-.23 1.13-.55 1.6-.95l1.5.55 1.5-2.6z",
  redirects: "M3 7h11M11 3.5 14.5 7 11 10.5M17 13H6M9 9.5 5.5 13 9 16.5",
  users:
    "M7.5 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.5 16.5c.5-2.9 2.6-4.5 5-4.5s4.5 1.6 5 4.5M13 3.25a3 3 0 0 1 0 5.5M15 12.25c1.3.6 2.2 1.9 2.5 4.25",
  account:
    "M10 10a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5zM3.5 17c.6-3.2 3.1-5 6.5-5s5.9 1.8 6.5 5",
  logout: "M8 3.5H4.5v13H8M12 6.5 15.5 10 12 13.5M15.5 10H8",
  menu: "M3 5.5h14M3 10h14M3 14.5h14",
  close: "M5 5l10 10M15 5 5 15",
  external: "M11 3.5h5.5V9M16.5 3.5 9 11M14 12v4.5H3.5V6H8",
  arrowRight: "M4 10h12M11.5 5.5 16 10l-4.5 4.5",
  arrowUp: "M10 15.5v-11M5.5 9 10 4.5 14.5 9",
  arrowDown: "M10 4.5v11M5.5 11l4.5 4.5 4.5-4.5",
  whatsapp:
    "M3.5 16.5l1-3.3A6.75 6.75 0 1 1 7 15.7zM7.6 7.2c.2-.5.6-.5.9-.5l.6 1.4-.6.8c.5 1 1.3 1.8 2.3 2.3l.8-.6 1.4.6c0 .3 0 .7-.5.9-.6.3-1.5.4-2.9-.4a7 7 0 0 1-2.3-2.3c-.8-1.4-.6-2.4-.2-2.9z",
  phone:
    "M6.5 3h-2A1.5 1.5 0 0 0 3 4.5C3 11.4 8.6 17 15.5 17a1.5 1.5 0 0 0 1.5-1.5v-2l-3.5-1.5-1.75 1.75a8 8 0 0 1-4.5-4.5L9 7.5z",
  mail: "M3 5h14v10H3zM3 5.5l7 5 7-5",
  spark:
    "M10 2.5v4M10 13.5v4M2.5 10h4M13.5 10h4M5 5l2.5 2.5M12.5 12.5 15 15M15 5l-2.5 2.5M7.5 12.5 5 15",
  inbox: "M3 11.5 5 4h10l2 7.5V16H3zM3 11.5h4l1 2h4l1-2h4",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  className = "size-5",
  ...props
}: { name: IconName } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={`shrink-0 ${className}`}
      {...props}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
