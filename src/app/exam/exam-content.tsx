import { getQuestionsCached } from "@/lib/load-questions";
import ExamPageClient from "@/components/exam/exam-page-client";

export default async function ExamContent() {
  const questions = await getQuestionsCached();
  return <ExamPageClient questions={questions} />;
}
