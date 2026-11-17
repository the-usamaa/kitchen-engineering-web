import Image from "next/image";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="bg-sidebar relative flex flex-1 items-center justify-center overflow-hidden px-4 py-12">
      {/* Dot grid (engineer's paper) with one fire glow rising from the bottom edge. */}
      <div
        aria-hidden
        className="dot-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]"
      />
      <div
        aria-hidden
        className="grain absolute inset-x-0 bottom-0 h-1/2 opacity-60 [background:radial-gradient(ellipse_70%_100%_at_50%_100%,rgb(255_74_0/0.32),rgb(254_0_0/0.10)_45%,transparent_75%)]"
      />
      <div className="relative w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-3">
          <Image
            src="/brand/logo-light.png"
            alt="Kitchen Engineering"
            width={474}
            height={120}
            className="h-10 w-auto"
            priority
          />
          <span className="tech-label text-sidebar-muted">KE / Admin console</span>
        </div>
        {/* Framed panel: hairline frame with red square markers on two corners. */}
        <div className="relative">
          <span aria-hidden className="marker absolute -top-1 -left-1 z-10" />
          <span aria-hidden className="marker absolute -right-1 -bottom-1 z-10" />
          <div className="bg-surface rounded-sm p-6 shadow-2xl ring-1 ring-white/20 sm:p-8">
            {children}
          </div>
        </div>
      </div>
    </main>
  );
}
