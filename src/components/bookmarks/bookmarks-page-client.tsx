"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Download, BookMarked } from "lucide-react";
import type { StudyQuestion } from "@/types/question";
import {
  getBookmarkIds,
  toggleBookmark,
  exportBookmarksJson,
} from "@/lib/storage";
import { QuestionCard } from "@/components/questions/question-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function BookmarksPageClient({ questions }: { questions: StudyQuestion[] }) {
  const [ids, setIds] = useState<number[]>([]);

  useEffect(() => {
    setIds(getBookmarkIds());
  }, []);

  const byId = useMemo(() => {
    const m = new Map<number, StudyQuestion>();
    questions.forEach((q) => m.set(q.id, q));
    return m;
  }, [questions]);

  const bookmarked = useMemo(
    () => ids.map((id) => byId.get(id)).filter(Boolean) as StudyQuestion[],
    [ids, byId]
  );

  function downloadJson() {
    const blob = new Blob([exportBookmarksJson(ids)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aws-aif-bookmarks-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!bookmarked.length) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text)]">Bookmarks</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Favorite questions from practice or flashcards appear here. Stored in this browser
            only.
          </p>
        </div>
        <EmptyState
          icon={BookMarked}
          title="No bookmarks yet"
          description="Use the bookmark icon while practicing or reviewing flashcards to save questions here."
          action={
            <Link href="/practice">
              <Button variant="primary">Go to practice</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text)]">Bookmarks</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">{bookmarked.length} saved</p>
        </div>
        <Button variant="secondary" type="button" onClick={downloadJson}>
          <Download className="h-4 w-4" />
          Export JSON
        </Button>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        {bookmarked.map((q) => (
          <div key={q.id} className="flex flex-col gap-2">
            <QuestionCard question={q} isBookmarked />
            <Button
              variant="ghost"
              className="self-end text-xs"
              type="button"
              onClick={() => setIds(toggleBookmark(q.id))}
            >
              Remove bookmark
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
