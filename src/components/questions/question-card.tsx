"use client";

import { motion } from "framer-motion";
import type { StudyQuestion } from "@/types/question";
import { DifficultyBadge } from "@/components/ui/difficulty-badge";
import { TypeBadge } from "@/components/ui/type-badge";
import { TagList } from "@/components/ui/tag-list";
import { hasMultipleChoiceOptions } from "@/lib/answer-utils";
import { BookMarked } from "lucide-react";

export function QuestionCard({
  question,
  showAnswer = true,
  showExplanation = true,
  isBookmarked,
}: {
  question: StudyQuestion;
  showAnswer?: boolean;
  showExplanation?: boolean;
  isBookmarked?: boolean;
}) {
  const mc = hasMultipleChoiceOptions(question);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 shadow-card"
    >
      {isBookmarked ? (
        <BookMarked className="absolute right-4 top-4 h-5 w-5 text-aws-orange" />
      ) : null}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-mono text-[var(--muted)]">#{question.id}</span>
        <TypeBadge type={question.type} />
        <DifficultyBadge difficulty={question.difficulty} />
      </div>
      <p className="mb-3 text-sm font-medium leading-relaxed text-[var(--text)]">
        {question.question}
      </p>
      {mc ? (
        <ul className="mb-4 space-y-2">
          {Object.entries(question.options!).map(([k, text]) => (
            <li
              key={k}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/50 px-3 py-2 text-sm text-[var(--muted)]"
            >
              <span className="font-mono text-aws-orange">{k}.</span> {text}
            </li>
          ))}
        </ul>
      ) : null}
      {showAnswer ? (
        <div className="mb-3 rounded-lg border border-aws-orange/30 bg-[var(--accent-dim)] px-3 py-2 text-sm">
          <span className="font-semibold text-aws-orange">Answer: </span>
          <span className="text-[var(--text)]">{question.answer}</span>
        </div>
      ) : null}
      {showExplanation ? (
        <p className="text-sm leading-relaxed text-[var(--muted)]">{question.explanation}</p>
      ) : null}
      <div className="mt-4 space-y-2 border-t border-[var(--border)] pt-4">
        <p className="text-xs text-[var(--muted)]">
          <span className="text-aws-orange/90">Domain: </span>
          {question.domain}
        </p>
        <p className="text-xs text-[var(--muted)]">{question.subdomain}</p>
        <TagList tags={question.tags} />
      </div>
    </motion.article>
  );
}
