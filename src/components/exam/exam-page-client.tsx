"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Clock, Send } from "lucide-react";
import type { StudyQuestion } from "@/types/question";
import { hasMultipleChoiceOptions, extractMcLetter } from "@/lib/answer-utils";
import { shortAnswerMatches } from "@/lib/short-answer";
import { appendQuizSession } from "@/lib/storage";
import { fireConfetti } from "@/lib/confetti-burst";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";

const EXAM_SECONDS = 65 * 60;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function grade(q: StudyQuestion, raw: string): boolean {
  const mc = hasMultipleChoiceOptions(q);
  if (mc) {
    const exp = extractMcLetter(q.answer);
    return exp ? raw.toUpperCase() === exp : false;
  }
  return shortAnswerMatches(raw, q.answer);
}

export default function ExamPageClient({ questions }: { questions: StudyQuestion[] }) {
  const [phase, setPhase] = useState<"setup" | "live" | "results">("setup");
  const [count, setCount] = useState(30);
  const [order, setOrder] = useState<StudyQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [remaining, setRemaining] = useState(EXAM_SECONDS);
  const [shortDraft, setShortDraft] = useState("");
  const submitted = useRef(false);

  const q = order[index];
  const mc = q ? hasMultipleChoiceOptions(q) : false;

  const finishExam = useCallback(() => {
    if (submitted.current) return;
    submitted.current = true;
    let correct = 0;
    order.forEach((item) => {
      const a = answers[item.id]?.trim() ?? "";
      if (a && grade(item, a)) correct += 1;
    });
    const total = order.length;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    appendQuizSession({ mode: "exam", score: correct, total });
    if (pct >= 90 && total >= 5) fireConfetti();
    setPhase("results");
  }, [order, answers]);

  useEffect(() => {
    if (phase !== "live") return;
    const t = setInterval(() => {
      setRemaining((r) => Math.max(0, r - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [phase]);

  useEffect(() => {
    if (phase === "live" && remaining === 0) {
      finishExam();
    }
  }, [phase, remaining, finishExam]);

  useEffect(() => {
    if (!q) return;
    setShortDraft(answers[q.id] ?? "");
  }, [q, answers]);

  const start = useCallback(() => {
    const n = Math.min(count, questions.length);
    const deck = shuffle(questions).slice(0, n);
    submitted.current = false;
    setOrder(deck);
    setIndex(0);
    setAnswers({});
    setRemaining(EXAM_SECONDS);
    setPhase("live");
  }, [count, questions]);

  const results = useMemo(() => {
    if (phase !== "results") return null;
    let correct = 0;
    order.forEach((item) => {
      const a = answers[item.id]?.trim() ?? "";
      if (a && grade(item, a)) correct += 1;
    });
    const total = order.length;
    return { correct, total, pct: total ? Math.round((correct / total) * 100) : 0 };
  }, [phase, order, answers]);

  if (phase === "setup") {
    const maxAll = questions.length;
    return (
      <div className="mx-auto max-w-xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text)]">Exam simulation</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Timed run ({EXAM_SECONDS / 60} minutes), no explanations until you submit. Scoring uses
            the same rules as practice mode (including short-answer leniency).
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 shadow-card">
          <label className="text-sm font-medium text-[var(--text)]">Number of questions</label>
          <select
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="mt-2 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
          >
            <option value={20}>20</option>
            <option value={30}>30</option>
            <option value={50}>50</option>
            <option value={maxAll}>All ({maxAll})</option>
          </select>
          <p className="mt-2 text-xs text-[var(--muted)]">
            Pool size: {questions.length} questions (loaded from the configured YAML bank).
          </p>
          <Button variant="primary" className="mt-6 w-full" type="button" onClick={start}>
            Begin exam
          </Button>
        </div>
      </div>
    );
  }

  if (phase === "results" && results) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-2xl font-bold text-[var(--text)]">Results</h1>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-8 text-center shadow-card">
          <p className="text-sm text-[var(--muted)]">Score</p>
          <p className="mt-2 text-4xl font-bold text-aws-orange">
            {results.correct}/{results.total}
          </p>
          <p className="mt-2 text-lg text-[var(--text)]">{results.pct}%</p>
          <Button
            variant="secondary"
            className="mt-8"
            type="button"
            onClick={() => setPhase("setup")}
          >
            New attempt
          </Button>
        </div>
        <ul className="space-y-3">
          {order.map((item) => {
            const a = answers[item.id]?.trim() ?? "";
            const ok = a ? grade(item, a) : false;
            return (
              <li
                key={item.id}
                className="rounded-xl border border-[var(--border)] bg-[var(--panel)] px-4 py-3 text-sm"
              >
                <span className="font-mono text-xs text-[var(--muted)]">#{item.id}</span>{" "}
                <span className={ok ? "text-emerald-400" : "text-rose-400"}>
                  {ok ? "Correct" : a ? "Incorrect" : "Skipped"}
                </span>
                <p className="mt-1 text-[var(--muted)]">
                  {item.question.length > 140 ? `${item.question.slice(0, 140)}…` : item.question}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  if (!q) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-bold text-[var(--text)]">Exam in progress</h1>
        <div className="flex items-center gap-2 rounded-xl border border-aws-orange/40 bg-[var(--accent-dim)] px-4 py-2 font-mono text-sm text-aws-orange">
          <Clock className="h-4 w-4" />
          {String(Math.floor(remaining / 60)).padStart(2, "0")}:
          {String(remaining % 60).padStart(2, "0")}
        </div>
      </div>
      <ProgressBar value={index + 1} max={order.length} />
      <motion.div
        key={q.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 shadow-card"
      >
        <p className="font-mono text-xs text-[var(--muted)]">
          Question {index + 1} of {order.length}
        </p>
        <p className="mt-4 text-base leading-relaxed text-[var(--text)]">{q.question}</p>
        {mc ? (
          <ul className="mt-4 space-y-2">
            {Object.entries(q.options!).map(([k, text]) => {
              const letter = k.toUpperCase();
              const active = answers[q.id] === k;
              return (
                <li key={k}>
                  <button
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: k }))}
                    className={`flex w-full rounded-xl border px-4 py-3 text-left text-sm ${
                      active
                        ? "border-aws-orange bg-[var(--accent-dim)]"
                        : "border-[var(--border)] bg-[var(--bg)]/40 hover:border-aws-orange/40"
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
            value={shortDraft}
            onChange={(e) => {
              const v = e.target.value;
              setShortDraft(v);
              setAnswers((prev) => ({ ...prev, [q.id]: v }));
            }}
            rows={3}
            className="mt-4 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--text)] outline-none ring-aws-orange/30 focus:ring-2"
            placeholder="Your answer"
          />
        )}
        <div className="mt-6 flex flex-wrap gap-2">
          <Button
            variant="secondary"
            type="button"
            disabled={index <= 0}
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
          >
            Previous
          </Button>
          <Button
            variant="secondary"
            type="button"
            disabled={index >= order.length - 1}
            onClick={() => setIndex((i) => Math.min(order.length - 1, i + 1))}
          >
            Next
          </Button>
          <Button variant="primary" type="button" onClick={finishExam}>
            <Send className="h-4 w-4" />
            Submit exam
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
