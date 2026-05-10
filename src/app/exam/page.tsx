import { Suspense } from "react";
import ExamContent from "./exam-content";
import { ExamPageSkeleton } from "@/components/questions/page-skeletons";

export const metadata = { title: "Exam simulation" };

export default function ExamPage() {
  return (
    <Suspense fallback={<ExamPageSkeleton />}>
      <ExamContent />
    </Suspense>
  );
}
