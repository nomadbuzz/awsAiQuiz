"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Filter, X } from "lucide-react";
import type { QuestionFilters, QuestionType } from "@/types/question";
import { countStructuredFilters } from "@/lib/filter-utils";
import { Button } from "@/components/ui/button";

function toggle<T extends string>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

function FilterFields({
  options,
  filters,
  onChange,
}: {
  options: {
    domains: string[];
    difficulties: string[];
    tags: string[];
    types: QuestionType[];
  };
  filters: QuestionFilters;
  onChange: (next: QuestionFilters) => void;
}) {
  return (
    <div className="grid gap-4 border-t border-[var(--border)] pt-4 md:grid-cols-2">
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
          Domain
        </p>
        <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto overscroll-contain pr-1">
          {options.domains.map((d) => {
            const on = filters.domains.includes(d);
            return (
              <button
                key={d}
                type="button"
                onClick={() => onChange({ ...filters, domains: toggle(filters.domains, d) })}
                className={`rounded-full border px-2 py-1 text-left text-xs transition-colors ${
                  on
                    ? "border-aws-orange bg-aws-orange/15 text-aws-orange"
                    : "border-[var(--border)] text-[var(--muted)] hover:border-aws-orange/40"
                }`}
              >
                {d.replace(/^\d+\.\d+\s*/, "")}
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
          Difficulty
        </p>
        <div className="flex flex-wrap gap-1.5">
          {options.difficulties.map((d) => {
            const on = filters.difficulties.includes(d);
            return (
              <button
                key={d}
                type="button"
                onClick={() =>
                  onChange({
                    ...filters,
                    difficulties: toggle(filters.difficulties, d),
                  })
                }
                className={`rounded-full border px-3 py-1 text-xs ${
                  on
                    ? "border-aws-orange bg-aws-orange/15 text-aws-orange"
                    : "border-[var(--border)] text-[var(--muted)] hover:border-aws-orange/40"
                }`}
              >
                {d}
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
          Question type
        </p>
        <div className="flex flex-wrap gap-1.5">
          {options.types.map((t) => {
            const on = filters.types.includes(t);
            return (
              <button
                key={t}
                type="button"
                onClick={() => onChange({ ...filters, types: toggle(filters.types, t) })}
                className={`rounded-full border px-3 py-1 text-xs capitalize ${
                  on
                    ? "border-aws-orange bg-aws-orange/15 text-aws-orange"
                    : "border-[var(--border)] text-[var(--muted)] hover:border-aws-orange/40"
                }`}
              >
                {t.replaceAll("-", " ")}
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
          Tags
        </p>
        <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto overscroll-contain pr-1">
          {options.tags.map((t) => {
            const on = filters.tags.includes(t);
            return (
              <button
                key={t}
                type="button"
                onClick={() => onChange({ ...filters, tags: toggle(filters.tags, t) })}
                className={`rounded-full border px-2 py-1 text-xs ${
                  on
                    ? "border-aws-orange bg-aws-orange/15 text-aws-orange"
                    : "border-[var(--border)] text-[var(--muted)] hover:border-aws-orange/40"
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function CollapsibleFilterPanel({
  options,
  filters,
  onChange,
  onClear,
  defaultOpen = false,
}: {
  options: {
    domains: string[];
    difficulties: string[];
    tags: string[];
    types: QuestionType[];
  };
  filters: QuestionFilters;
  onChange: (next: QuestionFilters) => void;
  onClear: () => void;
  /** For deep links / URL search you may start expanded */
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const structuredCount = countStructuredFilters(filters);

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] shadow-card">
      <div className="flex flex-wrap items-center gap-2 p-3 sm:p-4">
        <Button
          variant="secondary"
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="min-h-[44px] flex-1 justify-between gap-2 sm:flex-none sm:justify-center"
          aria-expanded={open}
        >
          <span className="flex items-center gap-2">
            <Filter className="h-4 w-4 shrink-0 text-aws-orange" />
            <span className="font-medium">
              Filters
              {structuredCount > 0 ? (
                <span className="ml-1 rounded-full bg-aws-orange/20 px-2 py-0.5 text-xs tabular-nums text-aws-orange">
                  {structuredCount}
                </span>
              ) : null}
            </span>
          </span>
          <motion.span
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
            className="inline-flex"
          >
            <ChevronDown className="h-4 w-4 shrink-0 text-[var(--muted)]" />
          </motion.span>
        </Button>
        {structuredCount > 0 ? (
          <Button variant="ghost" className="min-h-[44px] !px-3 text-xs" onClick={onClear} type="button">
            <X className="h-4 w-4" />
            Clear filters
          </Button>
        ) : null}
      </div>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="panel"
            initial={{ maxHeight: 0, opacity: 0 }}
            animate={{ maxHeight: 2200, opacity: 1 }}
            exit={{ maxHeight: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden px-3 pb-4 sm:px-4"
          >
            <FilterFields options={options} filters={filters} onChange={onChange} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
