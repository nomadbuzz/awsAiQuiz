import type { QuestionFilters } from "@/types/question";

/** Domain, difficulty, tag, and type selections (excludes text search). */
export function countStructuredFilters(filters: QuestionFilters): number {
  return (
    filters.domains.length +
    filters.difficulties.length +
    filters.tags.length +
    filters.types.length
  );
}
