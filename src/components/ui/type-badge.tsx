import type { QuestionType } from "@/types/question";

const labels: Record<QuestionType, string> = {
  "multiple-choice": "Multiple choice",
  "short-answer": "Short answer",
  scenario: "Scenario",
};

export function TypeBadge({ type }: { type: QuestionType }) {
  return (
    <span className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-xs text-[var(--muted)]">
      {labels[type]}
    </span>
  );
}
