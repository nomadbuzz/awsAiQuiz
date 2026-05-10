const BOOKMARKS_KEY = "aws-aif-prep:bookmarks";
const PRACTICE_KEY = "aws-aif-prep:practice";
const FLASHCARD_KEY = "aws-aif-prep:flashcard";
const STATS_KEY = "aws-aif-prep:sessions";

export type PracticePersist = {
  orderIds: number[];
  index: number;
  revealed: boolean;
  selections: Record<number, string>;
  shortInputs: Record<number, string>;
  graded: Record<number, boolean>;
};

export type QuizSessionRecord = {
  id: string;
  mode: "practice" | "exam" | "random";
  score: number;
  total: number;
  at: string;
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function getBookmarkIds(): number[] {
  if (typeof window === "undefined") return [];
  return safeParse<number[]>(localStorage.getItem(BOOKMARKS_KEY), []);
}

export function setBookmarkIds(ids: number[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify([...new Set(ids)].sort((a, b) => a - b)));
}

export function toggleBookmark(id: number): number[] {
  const cur = getBookmarkIds();
  const has = cur.includes(id);
  const next = has ? cur.filter((x) => x !== id) : [...cur, id].sort((a, b) => a - b);
  setBookmarkIds(next);
  return next;
}

export function getPracticePersist(): PracticePersist | null {
  if (typeof window === "undefined") return null;
  return safeParse<PracticePersist | null>(localStorage.getItem(PRACTICE_KEY), null);
}

export function setPracticePersist(data: PracticePersist | null): void {
  if (typeof window === "undefined") return;
  if (!data) localStorage.removeItem(PRACTICE_KEY);
  else localStorage.setItem(PRACTICE_KEY, JSON.stringify(data));
}

export function getFlashcardIndex(): number {
  if (typeof window === "undefined") return 0;
  const v = localStorage.getItem(FLASHCARD_KEY);
  const n = v ? parseInt(v, 10) : 0;
  return Number.isFinite(n) ? n : 0;
}

export function setFlashcardIndex(i: number): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(FLASHCARD_KEY, String(Math.max(0, i)));
}

export function getQuizSessions(): QuizSessionRecord[] {
  if (typeof window === "undefined") return [];
  return safeParse<QuizSessionRecord[]>(localStorage.getItem(STATS_KEY), []);
}

export function appendQuizSession(record: Omit<QuizSessionRecord, "id" | "at">): void {
  if (typeof window === "undefined") return;
  const list = getQuizSessions();
  const next: QuizSessionRecord = {
    ...record,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    at: new Date().toISOString(),
  };
  list.unshift(next);
  localStorage.setItem(STATS_KEY, JSON.stringify(list.slice(0, 200)));
}

export function exportBookmarksJson(ids: number[]): string {
  return JSON.stringify({ exportedAt: new Date().toISOString(), bookmarkIds: ids }, null, 2);
}
