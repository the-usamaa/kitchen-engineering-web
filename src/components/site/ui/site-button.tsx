import Link from "next/link";
import type { ReactNode } from "react";

export type SiteButtonVariant = "primary" | "light" | "ghost" | "ink";

type SiteButtonProps = {
  href: string;
  variant?: SiteButtonVariant;
  size?: "md" | "sm";
  icon?: ReactNode;
  /** Icon-only square button; `label` becomes the accessible name. */
  iconOnly?: boolean;
  className?: string;
  children: string;
};

/** The label inside a button, doubled in CSS (data-t) so it can roll on hover without JS. */
export function ButtonLabel({ children }: { children: string }) {
  return (
    <span className="btn-t" data-t={children}>
      <span>{children}</span>
    </span>
  );
}

export function buttonClass(variant: SiteButtonVariant = "primary", size: "md" | "sm" = "md", iconOnly = false) {
  return ["btn", `btn-${variant}`, size === "sm" && "btn-sm", iconOnly && "btn-icon"].filter(Boolean).join(" ");
}

export function SiteButton({ href, variant = "primary", size = "md", icon, iconOnly = false, className = "", children }: SiteButtonProps) {
  const external = /^https?:\/\//.test(href);
  const cls = `${buttonClass(variant, size, iconOnly)} ${className}`.trim();
  const inner = iconOnly ? icon : (
    <>
      <ButtonLabel>{children}</ButtonLabel>
      {icon}
    </>
  );
  if (external) {
    return (
      <a href={href} className={cls} aria-label={iconOnly ? children : undefined} target="_blank" rel="noopener">
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} aria-label={iconOnly ? children : undefined}>
      {inner}
    </Link>
  );
}
