"use client";

import { useMemo } from "react";
import { BarChart3 } from "lucide-react";
import { getQuizSessions, type QuizSessionRecord } from "@/lib/storage";
import { EmptyState } from "@/components/ui/empty-state";

function avgPct(sessions: QuizSessionRecord[]): number {
  if (!sessions.length) return 0;
  const sum = sessions.reduce((acc, s) => acc + (s.total ? s.score / s.total : 0), 0);
  return Math.round((sum / sessions.length) * 100);
}

export default function StatsPageClient() {
  const sessions = useMemo(() => getQuizSessions(), []);

  const byMode = useMemo(() => {
    const m: Record<string, QuizSessionRecord[]> = {};
    sessions.forEach((s) => {
      m[s.mode] = m[s.mode] ?? [];
      m[s.mode].push(s);
    });
    return m;
  }, [sessions]);

  if (!sessions.length) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text)]">Statistics</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Completed exam simulations are logged here for a lightweight progress view.
          </p>
        </div>
        <EmptyState
          icon={BarChart3}
          title="No sessions yet"
          description="Finish an exam simulation to populate your dashboard. Practice mode tracks session accuracy on-screen without persisting history."
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text)]">Statistics</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {sessions.length} recorded sessions · rolling average score{" "}
          <span className="text-aws-orange">{avgPct(sessions)}%</span>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {(["exam", "practice", "random"] as const).map((mode) => {
          const list = byMode[mode] ?? [];
          const last = list[0];
          return (
            <div
              key={mode}
              className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 shadow-card"
            >
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
                {mode}
              </p>
              <p className="mt-2 text-2xl font-bold text-[var(--text)]">{list.length}</p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                {last
                  ? `Last: ${last.score}/${last.total} · ${new Date(last.at).toLocaleString()}`
                  : "—"}
              </p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 shadow-card">
        <h2 className="text-sm font-semibold text-[var(--text)]">Recent sessions</h2>
        <ul className="mt-4 divide-y divide-[var(--border)]">
          {sessions.slice(0, 25).map((s) => {
            const pct = s.total ? Math.round((s.score / s.total) * 100) : 0;
            return (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="text-sm text-[var(--text)]">
                    <span className="capitalize text-aws-orange">{s.mode}</span> · {s.score}/
                    {s.total} ({pct}%)
                  </p>
                  <p className="text-xs text-[var(--muted)]">{new Date(s.at).toLocaleString()}</p>
                </div>
                <div className="h-2 w-32 overflow-hidden rounded-full bg-[var(--border)]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-aws-orange to-amber-400"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
