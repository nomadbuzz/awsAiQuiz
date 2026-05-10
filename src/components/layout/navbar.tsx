"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import {
  BookMarked,
  Brain,
  Home,
  Layers,
  LayoutGrid,
  Moon,
  PlayCircle,
  Search,
  SunMedium,
  Timer,
  BarChart3,
} from "lucide-react";
import { motion } from "framer-motion";

const links = [
  { href: "/", label: "Home", icon: Home },
  { href: "/practice", label: "Practice", icon: PlayCircle },
  { href: "/flashcards", label: "Flashcards", icon: Layers },
  { href: "/bookmarks", label: "Bookmarks", icon: BookMarked },
  { href: "/domains", label: "Domains", icon: LayoutGrid },
  { href: "/stats", label: "Stats", icon: BarChart3 },
  { href: "/exam", label: "Exam sim", icon: Timer },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [q, setQ] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    const v = q.trim();
    if (!v) {
      router.push("/practice");
      return;
    }
    router.push(`/practice?search=${encodeURIComponent(v)}`);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--panel)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between md:gap-4">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2">
            <motion.div
              whileHover={{ rotate: [0, -6, 6, 0] }}
              transition={{ duration: 0.5 }}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-aws-orange to-amber-500 text-black shadow-glow"
            >
              <Brain className="h-5 w-5" />
            </motion.div>
            <div>
              <p className="text-sm font-semibold leading-tight text-[var(--text)]">
                AWS AI Practitioner
              </p>
              <p className="text-xs text-[var(--muted)]">AIF-C01 prep</p>
            </div>
          </Link>
          {mounted ? (
            <button
              type="button"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              className="rounded-lg border border-[var(--border)] p-2 text-[var(--muted)] hover:border-aws-orange/50 hover:text-aws-orange md:hidden"
              aria-label="Toggle theme"
            >
              {resolvedTheme === "dark" ? (
                <SunMedium className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </button>
          ) : null}
        </div>

        <form
          onSubmit={onSearch}
          className="relative flex w-full flex-1 items-center md:max-w-md"
        >
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--muted)]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search questions…"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2 pl-9 pr-3 text-sm text-[var(--text)] outline-none ring-aws-orange/40 placeholder:text-[var(--muted)] focus:ring-2"
          />
        </form>

        <nav className="flex flex-wrap items-center gap-1 md:justify-end">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors md:text-sm ${
                  active
                    ? "bg-[var(--accent-dim)] text-aws-orange"
                    : "text-[var(--muted)] hover:bg-[var(--border)]/40 hover:text-[var(--text)]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}
          {mounted ? (
            <button
              type="button"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              className="hidden rounded-lg border border-[var(--border)] p-2 text-[var(--muted)] hover:border-aws-orange/50 hover:text-aws-orange md:block"
              aria-label="Toggle theme"
            >
              {resolvedTheme === "dark" ? (
                <SunMedium className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </button>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
