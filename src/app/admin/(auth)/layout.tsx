export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="border-border bg-surface w-full max-w-sm rounded-lg border p-6 shadow-sm sm:p-8">
        <p className="text-muted mb-6 text-sm font-medium">Kitchen Engineering · Admin</p>
        {children}
      </div>
    </main>
  );
}
