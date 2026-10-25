import { BrandMark } from "@/components/admin/sidebar";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="bg-sidebar relative flex flex-1 items-center justify-center overflow-hidden px-4 py-12">
      {/* Faint engineering grid behind the card. */}
      <div
        aria-hidden
        className="absolute inset-0 [background-image:linear-gradient(var(--steel-300)_1px,transparent_1px),linear-gradient(90deg,var(--steel-300)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)] [background-size:32px_32px] opacity-[0.07]"
      />
      <div className="relative w-full max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-3">
          <BrandMark className="size-9" />
          <span className="leading-tight">
            <span className="text-sidebar-foreground block text-sm font-semibold">
              Kitchen Engineering
            </span>
            <span className="text-sidebar-subtle block text-xs">Admin console</span>
          </span>
        </div>
        <div className="bg-surface rounded-xl p-6 shadow-2xl sm:p-8">{children}</div>
      </div>
    </main>
  );
}
