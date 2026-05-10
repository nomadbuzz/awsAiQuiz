import { Suspense } from "react";
import PracticeContent from "./practice-content";
import { PracticePageSkeleton } from "@/components/questions/page-skeletons";

type SearchParams = Promise<{ search?: string; q?: string }>;

export default function PracticePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<PracticePageSkeleton />}>
      <PracticeContent searchParams={searchParams} />
    </Suspense>
  );
}
