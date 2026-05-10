import { getQuestionsCached } from "@/lib/load-questions";
import DomainsPageClient from "@/components/domains/domains-page-client";

export default async function DomainsContent() {
  const questions = await getQuestionsCached();
  return <DomainsPageClient questions={questions} />;
}
