import { Suspense } from "react";
import DomainsContent from "./domains-content";
import { DomainsPageSkeleton } from "@/components/questions/page-skeletons";

export default function DomainsPage() {
  return (
    <Suspense fallback={<DomainsPageSkeleton />}>
      <DomainsContent />
    </Suspense>
  );
}
