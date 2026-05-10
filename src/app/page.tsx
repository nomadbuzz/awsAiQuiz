import { Suspense } from "react";
import HomeContent from "./home-content";
import { HomePageSkeleton } from "@/components/questions/page-skeletons";

export default function HomePage() {
  return (
    <Suspense fallback={<HomePageSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}
