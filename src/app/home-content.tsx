import { getQuestionsCached, extractFilterOptions } from "@/lib/load-questions";
import { HomeHero, HomeFeatureGrid } from "@/components/home/home-hero";
import { QUESTION_BANK_TARGET_SIZE } from "@/types/question";

export default async function HomeContent() {
  const questions = await getQuestionsCached();
  const { domains, difficulties, types } = extractFilterOptions(questions);
  const total = questions.length;

  return (
    <div className="space-y-12">
      <HomeHero total={total} targetSize={QUESTION_BANK_TARGET_SIZE} />
      <HomeFeatureGrid />
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 shadow-card">
        <h2 className="text-lg font-semibold text-[var(--text)]">Question bank snapshot</h2>
        {total < QUESTION_BANK_TARGET_SIZE ? (
          <p className="mt-2 text-xs text-amber-600 dark:text-amber-400/90">
            Loaded {total} of {QUESTION_BANK_TARGET_SIZE} expected items — drop your full bank into{" "}
            <code className="rounded bg-[var(--border)] px-1 py-0.5 font-mono text-[var(--text)]">
              public/data/aws-ai-practitioner-300.yaml
            </code>{" "}
            when ready.
          </p>
        ) : null}
        <dl className="mt-4 grid gap-4 sm:grid-cols-4">
          <div>
            <dt className="text-xs uppercase text-[var(--muted)]">Questions</dt>
            <dd className="mt-1 text-2xl font-bold text-aws-orange">{total}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-[var(--muted)]">Domains</dt>
            <dd className="mt-1 text-2xl font-bold text-aws-orange">{domains.length}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-[var(--muted)]">Difficulties</dt>
            <dd className="mt-1 text-2xl font-bold text-aws-orange">{difficulties.length}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-[var(--muted)]">Question types</dt>
            <dd className="mt-1 text-2xl font-bold text-aws-orange">{types.length}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
