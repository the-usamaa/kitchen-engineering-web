import { KE_LOGO_SVG } from "./ke-logo-svg";

export type KeLogoVariant = keyof typeof KE_LOGO_SVG;

/**
 * The Kitchen Engineering logo as inline SVG so its parts can move (docs/08-motion.md).
 * Classes: `ke-logo--load` (header, plays on page load), `ke-logo--draw` (one big reveal, needs
 * `data-ke-in` on a parent via `inView`), `ke-logo--loading` (mark as loader), `ke-logo--light`
 * (dark name for light backgrounds). The surrounding link supplies the accessible name.
 */
export function KeLogo({
  variant = "horizontal",
  className = "",
  height,
  inView,
}: {
  variant?: KeLogoVariant;
  className?: string;
  height?: number;
  inView?: boolean;
}) {
  const svg = KE_LOGO_SVG[variant]
    .replace('class="ke-logo"', `class="ke-logo ${className}"${inView ? " data-ke-in" : ""}`)
    .replace(
      ' role="img" aria-label="Kitchen Engineering"',
      ' aria-hidden="true" focusable="false"',
    );
  return (
    <span
      className="ke-logo-slot"
      style={height ? ({ "--ke-logo-h": `${height}px` } as React.CSSProperties) : undefined}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
