"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  Search,
  Bookmark,
} from "lucide-react";
import type { StudyQuestion, QuestionFilters, QuestionType } from "@/types/question";
import { applyQuestionFilters } from "@/lib/filters";
import { hasMultipleChoiceOptions } from "@/lib/answer-utils";
import { getFlashcardIndex, setFlashcardIndex, getBookmarkIds, toggleBookmark } from "@/lib/storage";
import { CollapsibleFilterPanel } from "@/components/questions/filter-panel";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { DifficultyBadge } from "@/components/ui/difficulty-badge";
import { TypeBadge } from "@/components/ui/type-badge";
import { TagList } from "@/components/ui/tag-list";
import { EmptyState } from "@/components/ui/empty-state";

const emptyFilters = (): QuestionFilters => ({
  search: "",
  domains: [],
  difficulties: [],
  tags: [],
  types: [],
});

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function FlashcardsPageClient({
  questions,
  filterOptions,
  initialSearch = "",
}: {
  questions: StudyQuestion[];
  filterOptions: {
    domains: string[];
    difficulties: string[];
    tags: string[];
    types: QuestionType[];
  };
  initialSearch?: string;
}) {
  const [filters, setFilters] = useState<QuestionFilters>(() => ({
    ...emptyFilters(),
    search: initialSearch,
  }));

  useEffect(() => {
    setFilters((f) => ({ ...f, search: initialSearch }));
  }, [initialSearch]);

  const filtered = useMemo(
    () => applyQuestionFilters(questions, filters),
    [questions, filters]
  );

  const [order, setOrder] = useState<StudyQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showExplanation, setShowExplanation] = useState(true);
  const [bookmarks, setBookmarks] = useState<number[]>([]);

  useEffect(() => {
    setBookmarks(getBookmarkIds());
  }, []);

  const filterKey = useMemo(() => filtered.map((q) => q.id).join(","), [filtered]);

  useEffect(() => {
    if (!filtered.length) {
      setOrder([]);
      setIndex(0);
      return;
    }
    setOrder(filtered);
    const saved = getFlashcardIndex();
    setIndex(Math.min(saved, Math.max(0, filtered.length - 1)));
    setFlipped(false);
  }, [filterKey, filtered]);

  useEffect(() => {
    if (!order.length) return;
    setFlashcardIndex(index);
  }, [index, order.length]);

  const q = order[index];

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => {
        const n = Math.max(0, Math.min(order.length - 1, i + delta));
        return n;
      });
      setFlipped(false);
    },
    [order.length]
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
        return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        go(1);
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(-1);
      }
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setFlipped((f) => !f);
      }
      if (e.key === "b" && q) {
        e.preventDefault();
        setBookmarks(toggleBookmark(q.id));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, q]);

  function onShuffleDeck() {
    if (!filtered.length) return;
    setOrder(shuffle(filtered));
    setIndex(0);
    setFlipped(false);
  }

  if (!filtered.length) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text)]">Flashcards</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Flip cards to reveal answers. Toggle explanations as you study.
          </p>
        </div>
        <CollapsibleFilterPanel
          options={filterOptions}
          filters={filters}
          onChange={setFilters}
          onClear={() => setFilters(emptyFilters())}
        />
        <EmptyState
          icon={Search}
          title="No cards in this deck"
          description="Adjust filters to include questions."
        />
      </div>
    );
  }

  if (!q) return null;

  const mc = hasMultipleChoiceOptions(q);
  const bookmarked = bookmarks.includes(q.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text)]">Flashcards</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Card {index + 1} of {order.length}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={showExplanation ? "primary" : "secondary"}
            type="button"
            onClick={() => setShowExplanation((s) => !s)}
          >
            {showExplanation ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            Explanation on flip
          </Button>
          <Button variant="secondary" type="button" onClick={onShuffleDeck}>
            <Shuffle className="h-4 w-4" />
            Shuffle deck
          </Button>
        </div>
      </div>

      <CollapsibleFilterPanel
        options={filterOptions}
        filters={filters}
        onChange={setFilters}
        onClear={() => setFilters(emptyFilters())}
      />

      <div className="mx-auto max-w-2xl space-y-6">
        <ProgressBar value={index + 1} max={order.length} />

        <motion.button
          type="button"
          onClick={() => setFlipped(!flipped)}
          className="relative min-h-[300px] w-full cursor-pointer text-left"
        >
          <AnimatePresence mode="wait">
            {!flipped ? (
              <motion.div
                key="front"
                initial={{ opacity: 0, rotateY: -90 }}
                animate={{ opacity: 1, rotateY: 0 }}
                exit={{ opacity: 0, rotateY: 90 }}
                transition={{ duration: 0.28 }}
                className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 shadow-card"
              >
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-[var(--muted)]">#{q.id}</span>
                  <TypeBadge type={q.type} />
                  <DifficultyBadge difficulty={q.difficulty} />
                  <Button
                    variant="ghost"
                    type="button"
                    className="!p-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      setBookmarks(toggleBookmark(q.id));
                    }}
                  >
                    <Bookmark
                      className={`h-5 w-5 ${bookmarked ? "fill-aws-orange text-aws-orange" : ""}`}
                    />
                  </Button>
                </div>
                <p className="text-lg font-medium leading-relaxed text-[var(--text)]">
                  {q.question}
                </p>
                {mc ? (
                  <ul className="mt-4 space-y-2 text-sm text-[var(--muted)]">
                    {Object.entries(q.options!).map(([k, t]) => (
                      <li key={k} className="rounded-lg border border-[var(--border)] px-3 py-2">
                        <span className="font-mono text-aws-orange">{k}.</span> {t}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <p className="mt-8 text-center text-xs text-[var(--muted)]">Tap to flip</p>
              </motion.div>
            ) : (
              <motion.div
                key="back"
                initial={{ opacity: 0, rotateY: 90 }}
                animate={{ opacity: 1, rotateY: 0 }}
                exit={{ opacity: 0, rotateY: -90 }}
                transition={{ duration: 0.28 }}
                className="rounded-2xl border border-aws-orange/30 bg-[var(--accent-dim)] p-6 shadow-card"
              >
                <p className="text-sm font-semibold text-aws-orange">Answer</p>
                <p className="mt-2 text-base text-[var(--text)]">{q.answer}</p>
                {showExplanation ? (
                  <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">{q.explanation}</p>
                ) : (
                  <p className="mt-4 text-xs italic text-[var(--muted)]">
                    Explanations hidden — enable with the control above.
                  </p>
                )}
                <div className="mt-6 border-t border-[var(--border)] pt-4">
                  <p className="text-xs text-[var(--muted)]">{q.domain}</p>
                  <div className="mt-2">
                    <TagList tags={q.tags} />
                  </div>
                </div>
                <p className="mt-6 text-center text-xs text-[var(--muted)]">Tap to flip back</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>

        <div className="flex justify-between gap-3">
          <Button variant="secondary" type="button" onClick={() => go(-1)} disabled={index <= 0}>
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <Button
            variant="secondary"
            type="button"
            onClick={() => go(1)}
            disabled={index >= order.length - 1}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-center text-xs text-[var(--muted)]">
          Space flips · Arrows navigate · B bookmarks
        </p>
      </div>
    </div>
  );
}
