"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Search,
  Shuffle,
  Sparkles,
  Timer,
  XCircle,
} from "lucide-react";
import type { StudyQuestion, QuestionFilters, QuestionType } from "@/types/question";
import { applyQuestionFilters } from "@/lib/filters";
import { hasMultipleChoiceOptions, extractMcLetter } from "@/lib/answer-utils";
import { shortAnswerMatches } from "@/lib/short-answer";
import {
  getBookmarkIds,
  setPracticePersist,
  toggleBookmark,
  appendQuizSession,
} from "@/lib/storage";
import { fireConfetti } from "@/lib/confetti-burst";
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

function shuffleIds(ids: number[]): number[] {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function gradeQuestion(q: StudyQuestion, letter?: string, short?: string): boolean | null {
  if (hasMultipleChoiceOptions(q)) {
    if (!letter) return null;
    const expected = extractMcLetter(q.answer);
    return expected ? letter.toUpperCase() === expected : null;
  }
  if (!short?.trim()) return null;
  return shortAnswerMatches(short, q.answer);
}

export default function PracticePageClient({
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

  const filterKey = useMemo(() => filtered.map((q) => q.id).join(","), [filtered]);

  const [orderIds, setOrderIds] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const [selection, setSelection] = useState<string | undefined>();
  const [shortInput, setShortInput] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [result, setResult] = useState<"correct" | "wrong" | null>(null);
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [randomJump, setRandomJump] = useState(false);
  const [timerOn, setTimerOn] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [sessionScore, setSessionScore] = useState({ correct: 0, graded: 0 });
  const lastConfettiAt = useRef(0);

  const byId = useMemo(() => {
    const m = new Map<number, StudyQuestion>();
    questions.forEach((q) => m.set(q.id, q));
    return m;
  }, [questions]);

  useEffect(() => {
    if (!filtered.length) {
      setOrderIds([]);
      setIndex(0);
      return;
    }
    setOrderIds(filtered.map((q) => q.id));
    setIndex(0);
    setSessionScore({ correct: 0, graded: 0 });
  }, [filterKey, filtered]);

  useEffect(() => {
    setBookmarks(getBookmarkIds());
  }, []);

  useEffect(() => {
    if (!timerOn) return;
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [timerOn]);

  useEffect(() => {
    if (!orderIds.length) return;
    setPracticePersist({
      orderIds,
      index,
      revealed,
      selections: {},
      shortInputs: {},
      graded: {},
    });
  }, [orderIds, index, revealed]);

  const currentId = orderIds[index];
  const current = currentId ? byId.get(currentId) : undefined;

  useEffect(() => {
    if (!current) return;
    setSelection(undefined);
    setShortInput("");
    setRevealed(false);
    setResult(null);
  }, [currentId, current]);

  const goNext = useCallback(() => {
    setIndex((i) => {
      if (!orderIds.length) return i;
      if (randomJump && orderIds.length > 1) {
        let n = i;
        while (n === i) n = Math.floor(Math.random() * orderIds.length);
        return n;
      }
      return Math.min(orderIds.length - 1, i + 1);
    });
  }, [orderIds, randomJump]);

  const goPrev = useCallback(() => {
    if (randomJump) return;
    setIndex((i) => Math.max(0, i - 1));
  }, [randomJump]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
        return;
      if (e.key === "ArrowRight" || e.key === "n") {
        e.preventDefault();
        goNext();
      }
      if (e.key === "ArrowLeft" || e.key === "p") {
        e.preventDefault();
        goPrev();
      }
      if (e.key === " " || e.key === "Enter") {
        if (!revealed && (selection || shortInput.trim())) {
          e.preventDefault();
          // handled by onCheck via state in closure - trigger check
          const btn = document.getElementById("practice-check-btn");
          btn?.click();
        } else if (e.key === " " && revealed) {
          e.preventDefault();
          goNext();
        }
      }
      if (e.key === "b" && current) {
        e.preventDefault();
        setBookmarks(toggleBookmark(current.id));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, goNext, goPrev, revealed, selection, shortInput]);

  function onCheck() {
    if (!current || revealed) return;
    const mc = hasMultipleChoiceOptions(current);
    const ok = gradeQuestion(current, mc ? selection : undefined, shortInput);
    if (ok === null) return;
    setRevealed(true);
    setResult(ok ? "correct" : "wrong");
    setSessionScore((s) => {
      const graded = s.graded + 1;
      const correct = s.correct + (ok ? 1 : 0);
      const ratio = correct / graded;
      const now = Date.now();
      if (graded >= 5 && ratio >= 0.9 && now - lastConfettiAt.current > 8000) {
        lastConfettiAt.current = now;
        fireConfetti();
      }
      return { correct, graded };
    });
  }

  function onRevealOnly() {
    if (!current) return;
    setRevealed(true);
    setResult(null);
  }

  function onShuffle() {
    const ids = filtered.map((q) => q.id);
    if (!ids.length) return;
    setOrderIds(shuffleIds(ids));
    setIndex(0);
    setSelection(undefined);
    setShortInput("");
    setRevealed(false);
    setResult(null);
  }

  const bookmarked = current ? bookmarks.includes(current.id) : false;

  if (!filtered.length) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text)]">Practice mode</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Work through questions with scoring, shuffle, and bookmarks.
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
          title="No questions match"
          description="Relax your filters or clear search to see questions again."
        />
      </div>
    );
  }

  if (!current) {
    return null;
  }

  const mc = hasMultipleChoiceOptions(current);
  const progressMax = orderIds.length;
  const progressVal = index + 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text)]">Practice mode</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {filtered.length} in pool · Question {index + 1} of {orderIds.length}
            {timerOn ? (
              <span className="ml-2 font-mono text-aws-orange">
                · {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")}
              </span>
            ) : null}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={timerOn ? "primary" : "secondary"}
            type="button"
            onClick={() => {
              setTimerOn((t) => !t);
              if (!timerOn) setElapsed(0);
            }}
          >
            <Timer className="h-4 w-4" />
            Timer
          </Button>
          <Button variant="secondary" type="button" onClick={onShuffle}>
            <Shuffle className="h-4 w-4" />
            Shuffle
          </Button>
          <Button
            variant={randomJump ? "primary" : "secondary"}
            type="button"
            onClick={() => setRandomJump((r) => !r)}
          >
            <Sparkles className="h-4 w-4" />
            Random next
          </Button>
        </div>
      </div>

      <CollapsibleFilterPanel
        options={filterOptions}
        filters={filters}
        onChange={setFilters}
        onClear={() => setFilters(emptyFilters())}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_220px]">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 shadow-card"
        >
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-[var(--muted)]">#{current.id}</span>
            <TypeBadge type={current.type} />
            <DifficultyBadge difficulty={current.difficulty} />
            <Button
              variant="ghost"
              type="button"
              className="!p-2"
              onClick={() => setBookmarks(toggleBookmark(current.id))}
              aria-label="Bookmark"
            >
              <Bookmark
                className={`h-5 w-5 ${bookmarked ? "fill-aws-orange text-aws-orange" : ""}`}
              />
            </Button>
          </div>
          <p className="mb-6 text-base leading-relaxed text-[var(--text)]">{current.question}</p>

          {mc ? (
            <ul className="mb-6 space-y-2">
              {Object.entries(current.options!).map(([k, text]) => {
                const active = selection === k;
                const letter = k.toUpperCase();
                return (
                  <li key={k}>
                    <button
                      type="button"
                      disabled={revealed}
                      onClick={() => setSelection(k)}
                      className={`flex w-full rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                        active
                          ? "border-aws-orange bg-[var(--accent-dim)] text-[var(--text)]"
                          : "border-[var(--border)] bg-[var(--bg)]/40 text-[var(--muted)] hover:border-aws-orange/40"
                      }`}
                    >
                      <span className="mr-3 font-mono text-aws-orange">{letter}.</span>
                      {text}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <textarea
              value={shortInput}
              onChange={(e) => setShortInput(e.target.value)}
              disabled={revealed}
              placeholder="Type your answer…"
              rows={3}
              className="mb-6 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--text)] outline-none ring-aws-orange/30 focus:ring-2 disabled:opacity-60"
            />
          )}

          <div className="flex flex-wrap gap-2">
            <Button
              id="practice-check-btn"
              variant="primary"
              type="button"
              onClick={onCheck}
              disabled={revealed}
            >
              Check answer
            </Button>
            <Button variant="secondary" type="button" onClick={onRevealOnly} disabled={revealed}>
              Reveal only
            </Button>
          </div>

          <AnimatePresence>
            {revealed ? (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-6 space-y-3 rounded-xl border border-aws-orange/25 bg-[var(--accent-dim)] p-4"
              >
                {result === "correct" ? (
                  <p className="flex items-center gap-2 text-sm font-medium text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" /> Correct
                  </p>
                ) : null}
                {result === "wrong" ? (
                  <p className="flex items-center gap-2 text-sm font-medium text-rose-400">
                    <XCircle className="h-4 w-4" /> Incorrect — review below
                  </p>
                ) : null}
                <p className="text-sm text-[var(--text)]">
                  <span className="font-semibold text-aws-orange">Answer: </span>
                  {current.answer}
                </p>
                <p className="text-sm leading-relaxed text-[var(--muted)]">{current.explanation}</p>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <div className="mt-6 border-t border-[var(--border)] pt-4">
            <p className="text-xs text-[var(--muted)]">{current.subdomain}</p>
            <div className="mt-2">
              <TagList tags={current.tags} />
            </div>
          </div>
        </motion.div>

        <aside className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--panel)]/80 p-4 text-sm">
          <div>
            <p className="text-xs font-medium uppercase text-[var(--muted)]">Session</p>
            <p className="mt-1 text-[var(--text)]">
              {sessionScore.correct} / {sessionScore.graded} correct
              {sessionScore.graded > 0 ? (
                <span className="text-[var(--muted)]">
                  {" "}
                  (
                  {Math.round((sessionScore.correct / sessionScore.graded) * 100)}
                  % of graded)
                </span>
              ) : null}
            </p>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium uppercase text-[var(--muted)]">Progress</p>
            <ProgressBar value={progressVal} max={progressMax} />
          </div>
          <p className="text-xs leading-relaxed text-[var(--muted)]">
            Shortcuts: ← → navigate · Space check / next · B bookmark
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" type="button" onClick={goPrev}>
              <ChevronLeft className="h-4 w-4" />
              Prev
            </Button>
            <Button variant="secondary" className="flex-1" type="button" onClick={goNext}>
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <Button
            variant="ghost"
            className="w-full text-xs"
            type="button"
            disabled={sessionScore.graded === 0}
            onClick={() =>
              appendQuizSession({
                mode: "practice",
                score: sessionScore.correct,
                total: sessionScore.graded,
              })
            }
          >
            Log session to stats
          </Button>
        </aside>
      </div>
    </div>
  );
}
