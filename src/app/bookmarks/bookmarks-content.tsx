import { getQuestionsCached } from "@/lib/load-questions";
import BookmarksPageClient from "@/components/bookmarks/bookmarks-page-client";

export default async function BookmarksContent() {
  const questions = await getQuestionsCached();
  return <BookmarksPageClient questions={questions} />;
}
