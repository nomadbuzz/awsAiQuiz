import type { StudyQuestion, QuestionFilters } from "@/types/question";

function matchesSearch(q: StudyQuestion, searchLower: string): boolean {
  if (!searchLower) return true;
  if (q.searchIndex) return q.searchIndex.includes(searchLower);
  return (
    q.question.toLowerCase().includes(searchLower) ||
    q.explanation.toLowerCase().includes(searchLower) ||
    q.answer.toLowerCase().includes(searchLower) ||
    q.domain.toLowerCase().includes(searchLower) ||
    q.subdomain.toLowerCase().includes(searchLower) ||
    (q.tags ?? []).some((t) => t.toLowerCase().includes(searchLower))
  );
}

export function applyQuestionFilters(
  questions: StudyQuestion[],
  filters: QuestionFilters
): StudyQuestion[] {
  const searchLower = filters.search.trim().toLowerCase();
  const domainSet = new Set(filters.domains);
  const difficultySet = new Set(filters.difficulties);
  const typeSet = new Set(filters.types);
  const tagFilters = filters.tags;
  const needDomain = domainSet.size > 0;
  const needDifficulty = difficultySet.size > 0;
  const needType = typeSet.size > 0;
  const needTags = tagFilters.length > 0;

  return questions.filter((q) => {
    if (!matchesSearch(q, searchLower)) return false;
    if (needDomain && !domainSet.has(q.domain)) return false;
    if (needDifficulty && !difficultySet.has(q.difficulty)) return false;
    if (needType && !typeSet.has(q.type)) return false;
    if (needTags) {
      const has = tagFilters.some((t) => q.tags.includes(t));
      if (!has) return false;
    }
    return true;
  });
}
