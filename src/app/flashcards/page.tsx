import { Suspense } from "react";
import FlashcardsContent from "./flashcards-content";
import { FlashcardsPageSkeleton } from "@/components/questions/page-skeletons";

type SearchParams = Promise<{ search?: string; q?: string }>;

export default function FlashcardsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<FlashcardsPageSkeleton />}>
      <FlashcardsContent searchParams={searchParams} />
    </Suspense>
  );
}
