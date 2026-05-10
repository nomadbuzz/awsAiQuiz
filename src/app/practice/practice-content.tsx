import { getQuestionsCached, extractFilterOptions } from "@/lib/load-questions";
import PracticePageClient from "@/components/practice/practice-page-client";

type SearchParams = Promise<{ search?: string; q?: string }>;

export default async function PracticeContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const initialSearch = (sp.search ?? sp.q ?? "").trim();
  const questions = await getQuestionsCached();
  const filterOptions = extractFilterOptions(questions);

  return (
    <PracticePageClient
      questions={questions}
      filterOptions={filterOptions}
      initialSearch={initialSearch}
    />
  );
}
