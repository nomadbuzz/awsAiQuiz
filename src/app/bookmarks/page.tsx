import { Suspense } from "react";
import BookmarksContent from "./bookmarks-content";
import { BookmarksPageSkeleton } from "@/components/questions/page-skeletons";

export default function BookmarksPage() {
  return (
    <Suspense fallback={<BookmarksPageSkeleton />}>
      <BookmarksContent />
    </Suspense>
  );
}
