"use client";

import { useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import type { StudyQuestion } from "@/types/question";
import { LayoutGrid } from "lucide-react";

export default function DomainsPageClient({ questions }: { questions: StudyQuestion[] }) {
  const groups = useMemo(() => {
    const m = new Map<string, number>();
    questions.forEach((q) => {
      m.set(q.domain, (m.get(q.domain) ?? 0) + 1);
    });
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [questions]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text)]">Domain overview</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Official exam blueprint areas represented in your question bank.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {groups.map(([domain, count], i) => (
          <motion.div
            key={domain}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
          >
            <Link
              href={`/practice?search=${encodeURIComponent(domain)}`}
              className="block h-full rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 shadow-card transition-colors hover:border-aws-orange/40"
            >
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-[var(--accent-dim)] p-2 text-aws-orange">
                  <LayoutGrid className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium leading-snug text-[var(--text)]">{domain}</p>
                  <p className="mt-2 text-xs text-[var(--muted)]">{count} questions</p>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
