import Link from "next/link";
import type { ReactNode } from "react";

export type ButtonVariant = "primary" | "light" | "ghost" | "ink";

/** Label that rolls up on hover with no JS: the duplicate sits below and slides in. */
export function BtnLabel({ children }: { children: string }) {
  return (
    <>
      <span className="btn-t" data-t={children}>
        <span>{children}</span>
      </span>
      <span className="btn-dots" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    </>
  );
}

export function btnClass(variant: ButtonVariant, size?: "sm", iconOnly?: boolean, extra?: string) {
  return ["btn", `btn-${variant}`, size === "sm" && "btn-sm", iconOnly && "btn-icon", extra]
    .filter(Boolean)
    .join(" ");
}

export function SiteButton({
  href,
  variant,
  size,
  icon,
  children,
  className,
}: {
  href: string;
  variant: ButtonVariant;
  size?: "sm";
  icon?: ReactNode;
  children: string;
  className?: string;
}) {
  return (
    <Link href={href} className={btnClass(variant, size, false, className)}>
      <BtnLabel>{children}</BtnLabel>
      {icon}
    </Link>
  );
}
