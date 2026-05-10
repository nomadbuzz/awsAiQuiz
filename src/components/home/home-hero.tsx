"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BookMarked, BookOpen, Layers, PlayCircle, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HomeHero({
  total,
  targetSize,
}: {
  total: number;
  targetSize: number;
}) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-gradient-to-br from-[var(--panel)] via-[var(--panel)] to-black/40 p-8 shadow-glow md:p-12">
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-aws-orange/10 blur-3xl" />
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-sm font-medium uppercase tracking-wider text-aws-orange">
          AIF-C01 study companion
        </p>
        <h1 className="mt-3 max-w-2xl text-balance text-3xl font-bold tracking-tight text-[var(--text)] md:text-4xl">
          Prepare for the AWS Certified AI Practitioner exam
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
          Built for a {targetSize}-question bank ({total} loaded) — practice mode, flashcards,
          bookmarks, collapsible filters, and a timed exam simulation in an AWS-inspired console.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/practice">
            <Button variant="primary" className="gap-2">
              <PlayCircle className="h-4 w-4" />
              Start practice
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/flashcards">
            <Button variant="secondary" className="gap-2">
              <Layers className="h-4 w-4" />
              Flashcards
            </Button>
          </Link>
          <Link href="/exam">
            <Button variant="secondary" className="gap-2">
              <Timer className="h-4 w-4" />
              Exam sim
            </Button>
          </Link>
        </div>
      </motion.div>
    </section>
  );
}

export function HomeFeatureGrid() {
  const items = [
    {
      title: "Filtered study",
      body: "Search plus collapsible domain, tag, difficulty, and type filters keep the UI compact.",
      icon: BookOpen,
      href: "/practice",
    },
    {
      title: "Flashcards",
      body: "Flip cards, hide explanations, shuffle decks, and resume where you left off.",
      icon: Layers,
      href: "/flashcards",
    },
    {
      title: "Bookmarks & export",
      body: "Local favorites with one-click JSON export for backup or sharing.",
      icon: BookMarked,
      href: "/bookmarks",
    },
  ];
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {items.map((item, i) => (
        <motion.div
          key={item.title}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 + i * 0.06 }}
        >
          <Link
            href={item.href}
            className="flex h-full flex-col rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 shadow-card transition-colors hover:border-aws-orange/35"
          >
            <item.icon className="h-8 w-8 text-aws-orange" />
            <h2 className="mt-4 text-lg font-semibold text-[var(--text)]">{item.title}</h2>
            <p className="mt-2 flex-1 text-sm text-[var(--muted)]">{item.body}</p>
            <span className="mt-4 text-sm font-medium text-aws-orange">Open →</span>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
