import Link from "next/link";

// Minimal until the Phase 6 templates; Next.js adds noindex and the 404 status.
export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-3 px-4 py-16">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="text-foreground/70">The page you were looking for doesn&rsquo;t exist.</p>
      <p className="flex gap-4">
        <Link href="/" className="text-primary hover:underline">
          Home page
        </Link>
        <Link href="/products" className="text-primary hover:underline">
          Catalogue
        </Link>
      </p>
    </main>
  );
}
