import type { ReactNode } from "react";

const tones = {
  error: "border-danger/30 bg-danger-surface text-danger",
  success: "border-success/30 bg-success-surface text-success",
  info: "border-border bg-surface-muted text-foreground",
} as const;

export function Alert({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-md border px-3 py-2 text-sm ${tones[tone]}`}
    >
      {children}
    </div>
  );
}
