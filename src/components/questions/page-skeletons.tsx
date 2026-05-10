import { Skeleton } from "@/components/ui/skeleton";

export function FilterPanelSkeleton() {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4 shadow-card">
      <Skeleton className="h-11 w-full max-w-md" />
    </div>
  );
}

export function PracticePageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-4 w-80" />
      </div>
      <FilterPanelSkeleton />
      <div className="grid gap-6 lg:grid-cols-[1fr_220px]">
        <Skeleton className="min-h-[420px] w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl lg:min-h-0" />
      </div>
    </div>
  );
}

export function FlashcardsPageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>
      <FilterPanelSkeleton />
      <div className="mx-auto max-w-2xl space-y-6">
        <Skeleton className="h-2 w-full rounded-full" />
        <Skeleton className="min-h-[300px] w-full rounded-2xl" />
        <div className="flex gap-3">
          <Skeleton className="h-10 flex-1 rounded-lg" />
          <Skeleton className="h-10 flex-1 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function HomePageSkeleton() {
  return (
    <div className="space-y-12">
      <Skeleton className="min-h-[280px] w-full rounded-3xl" />
      <div className="grid gap-4 md:grid-cols-3">
        <Skeleton className="h-48 rounded-2xl" />
        <Skeleton className="h-48 rounded-2xl" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
      <Skeleton className="h-40 w-full rounded-2xl" />
    </div>
  );
}

export function BookmarksPageSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-9 w-48" />
      <div className="grid gap-6 md:grid-cols-2">
        <Skeleton className="h-96 rounded-2xl" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    </div>
  );
}

export function DomainsPageSkeleton() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-9 w-64" />
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export function ExamPageSkeleton() {
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <Skeleton className="h-9 w-72" />
      <Skeleton className="h-64 w-full rounded-2xl" />
    </div>
  );
}
