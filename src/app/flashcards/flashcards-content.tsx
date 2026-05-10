import { getQuestionsCached, extractFilterOptions } from "@/lib/load-questions";
import FlashcardsPageClient from "@/components/flashcards/flashcards-page-client";

type SearchParams = Promise<{ search?: string; q?: string }>;

export default async function FlashcardsContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const initialSearch = (sp.search ?? sp.q ?? "").trim();
  const questions = await getQuestionsCached();
  const filterOptions = extractFilterOptions(questions);

  return (
    <FlashcardsPageClient
      questions={questions}
      filterOptions={filterOptions}
      initialSearch={initialSearch}
    />
  );
}
