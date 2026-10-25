import type { ReactNode } from "react";

/** Label, help and error around any control. `id` must match the control's id. */
export function FormControl({
  id,
  label,
  help,
  error,
  children,
  hideLabel = false,
}: {
  id: string;
  label: string;
  help?: string;
  error?: string;
  children: ReactNode;
  hideLabel?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={hideLabel ? "sr-only" : "text-sm font-medium"}>
        {label}
      </label>
      {children}
      {help && (
        <p id={`${id}-help`} className="text-muted text-xs">
          {help}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-danger text-xs">
          {error}
        </p>
      )}
    </div>
  );
}

/** aria props a control needs to point at its FormControl help/error text. */
export function describedBy(id: string, help?: string, error?: string) {
  const ids = [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(" ");
  return {
    "aria-describedby": ids || undefined,
    "aria-invalid": error ? true : undefined,
  } as const;
}

export const controlClass =
  "border-border bg-surface hover:border-border-strong focus-visible:border-primary focus-visible:outline-primary/25 aria-invalid:border-danger w-full rounded-md border px-3 text-sm shadow-xs transition-[border-color] duration-150 focus-visible:outline-3 focus-visible:outline-offset-0";
