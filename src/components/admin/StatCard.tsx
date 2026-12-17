import type { ReactNode } from "react";

export const StatCard = ({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
}) => (
  <div className="rounded-k-lg border-2 border-k-line bg-k-surface p-5 shadow-[0_3px_0_hsl(var(--k-line))]">
    <div className="flex items-center justify-between gap-2 k-overline text-k-ink-muted">
      <span>{label}</span>
      {icon}
    </div>
    <div className="mt-2 font-mono text-3xl font-semibold text-k-ink">{value}</div>
    {hint && <div className="mt-1 k-caption text-k-ink-subtle">{hint}</div>}
  </div>
);
