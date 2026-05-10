import { Navbar } from "@/components/layout/navbar";

export function MainShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">{children}</main>
      <footer className="border-t border-[var(--border)] py-6 text-center text-xs text-[var(--muted)]">
        Study aid — not affiliated with Amazon Web Services. Verify answers against official
        materials.
      </footer>
    </div>
  );
}
