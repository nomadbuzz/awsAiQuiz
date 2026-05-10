"use client";

import { motion } from "framer-motion";

export function ProgressBar({
  value,
  max,
  className = "",
}: {
  value: number;
  max: number;
  className?: string;
}) {
  const pct = max <= 0 ? 0 : Math.min(100, Math.round((value / max) * 100));
  return (
    <div
      className={`h-2 w-full overflow-hidden rounded-full bg-[var(--border)] ${className}`}
    >
      <motion.div
        className="h-full rounded-full bg-gradient-to-r from-aws-orange to-amber-400"
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ type: "spring", stiffness: 120, damping: 20 }}
      />
    </div>
  );
}
