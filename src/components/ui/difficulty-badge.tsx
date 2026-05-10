import type { StudyQuestion } from "@/types/question";

const styles: Record<string, string> = {
  Easy: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  Medium: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Hard: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

export function DifficultyBadge({ difficulty }: { difficulty: StudyQuestion["difficulty"] }) {
  const cls = styles[difficulty] ?? "bg-[var(--border)] text-[var(--muted)] border-[var(--border)]";
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${cls}`}
    >
      {difficulty}
    </span>
  );
}
