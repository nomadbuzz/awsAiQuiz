import { Hash } from "lucide-react";

export function TagList({ tags }: { tags: string[] }) {
  if (!tags.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((t) => (
        <span
          key={t}
          className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--accent-dim)] px-2 py-0.5 text-xs text-aws-orange"
        >
          <Hash className="h-3 w-3 opacity-70" />
          {t}
        </span>
      ))}
    </div>
  );
}
