"use client";

import { forwardRef } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const variants: Record<Variant, string> = {
  primary:
    "bg-aws-orange text-black font-medium hover:bg-aws-orange-hover shadow-glow",
  secondary:
    "bg-[var(--panel)] border border-[var(--border)] text-[var(--text)] hover:border-aws-orange/50",
  ghost: "text-[var(--muted)] hover:text-aws-orange hover:bg-[var(--accent-dim)]",
  danger: "bg-rose-600/90 text-white hover:bg-rose-600",
};

export type ButtonProps = HTMLMotionProps<"button"> & {
  variant?: Variant;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className = "", variant = "secondary", ...props },
  ref
) {
  return (
    <motion.button
      ref={ref}
      whileTap={{ scale: 0.98 }}
      type={props.type ?? "button"}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm transition-colors disabled:opacity-40 ${variants[variant]} ${className}`}
      {...props}
    />
  );
});
