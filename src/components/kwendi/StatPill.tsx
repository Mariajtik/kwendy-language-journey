/**
 * StatPill — a metric in the home header (streak, gems, hearts).
 * Icon + value + optional unit label. Muted when the value is unavailable,
 * and always readable by a screen reader through one combined label.
 */
import * as React from "react";
import { cn } from "@/lib/utils";
import { Skeleton } from "./Skeleton";

export const StatPill = ({
  icon,
  value,
  label,
  onClick,
  tone = "ink",
  dimmed = false,
  loading = false,
  className,
}: {
  icon: React.ReactNode;
  value: React.ReactNode;
  /** Accessible name, e.g. "Ofensiva de 5 dias". */
  label: string;
  onClick?: () => void;
  tone?: "ink" | "red";
  dimmed?: boolean;
  loading?: boolean;
  className?: string;
}) => {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      {...(onClick ? { type: "button" as const, onClick, "aria-label": label } : { "aria-label": label })}
      className={cn(
        "flex min-h-12 items-center gap-1.5 rounded-k-pill px-2.5",
        "transition-colors duration-kfast ease-[var(--k-ease-standard)]",
        onClick && "hover:bg-k-sunken active:bg-k-line focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700",
        dimmed && "opacity-45",
        className,
      )}
    >
      <span className="grid h-6 w-6 place-items-center" aria-hidden>
        {icon}
      </span>
      {loading ? (
        <Skeleton className="h-4 w-6" />
      ) : (
        <span className={cn("k-num text-[0.9375rem] leading-none", tone === "red" ? "text-k-red-700" : "text-k-ink")}>
          {value}
        </span>
      )}
    </Tag>
  );
};
