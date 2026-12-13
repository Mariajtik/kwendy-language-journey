/**
 * ProgressBar — one progress style for the whole app.
 * Always paired with a text label so progress is never colour-only.
 */
import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

type Tone = "green" | "yellow" | "red";

const FILL: Record<Tone, string> = {
  green: "bg-k-green-500",
  yellow: "bg-k-yellow-500",
  red: "bg-k-red-500",
};

export const ProgressBar = ({
  value,
  tone = "green",
  label,
  className,
  trackClassName,
}: {
  value: number;
  tone?: Tone;
  /** Screen-reader text, e.g. "2 de 5 lições". */
  label: string;
  className?: string;
  trackClassName?: string;
}) => {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  const reduce = useReducedMotion() ?? false;
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-valuetext={label}
      className={cn("h-2.5 w-full overflow-hidden rounded-k-pill bg-k-sunken", trackClassName, className)}
    >
      <motion.div
        className={cn("h-full rounded-k-pill", FILL[tone])}
        initial={false}
        animate={{ width: `${pct}%` }}
        transition={{ duration: reduce ? 0 : 0.3, ease: [0, 0, 0.2, 1] }}
      />
    </div>
  );
};
