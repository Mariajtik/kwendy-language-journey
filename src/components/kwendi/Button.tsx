/**
 * Button — Kwendi base action.
 * One visual primary action per screen. Every state is defined:
 * rest, hover, pressed, focus-visible, disabled, loading.
 * Colours come from the semantic tokens only (DESIGN.md §1).
 */
import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "gold" | "green" | "clay" | "ghost";
type Size = "md" | "lg";

const VARIANT: Record<Variant, string> = {
  primary:
    "bg-k-red-600 text-white shadow-[0_4px_0_hsl(var(--k-red-700))] hover:bg-k-red-700 active:shadow-none",
  secondary:
    "bg-k-surface text-k-ink border-2 border-k-line shadow-[0_4px_0_hsl(var(--k-line))] hover:bg-k-paper active:shadow-none",
  gold:
    "bg-k-yellow-500 text-k-yellow-800 shadow-[0_4px_0_hsl(var(--k-yellow-700))] hover:brightness-[0.97] active:shadow-none",
  green:
    "bg-k-green-500 text-k-green-800 shadow-[0_4px_0_hsl(var(--k-green-700))] hover:brightness-[0.97] active:shadow-none",
  clay:
    "bg-k-brown-700 text-k-surface border-2 border-k-brown-800 shadow-[0_4px_0_hsl(var(--k-brown-800))] hover:brightness-[1.08] active:shadow-none",
  ghost: "bg-transparent text-k-ink-muted hover:bg-k-sunken active:bg-k-line",
};

const SIZE: Record<Size, string> = {
  md: "min-h-12 px-5 k-body",
  lg: "min-h-14 px-6 k-body",
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  /** Stretch to the container width (default for lesson CTAs). */
  block?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading = false, block = false, disabled, children, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex select-none items-center justify-center gap-2 rounded-k-md",
        "font-extrabold uppercase tracking-wide",
        "transition-[transform,box-shadow,background-color] duration-kfast ease-[var(--k-ease-standard)]",
        "active:translate-y-1 disabled:cursor-not-allowed disabled:opacity-55 disabled:shadow-k-rest disabled:active:translate-y-0",
        "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper",
        "motion-reduce:transition-none motion-reduce:active:translate-y-0",
        VARIANT[variant],
        SIZE[size],
        block && "w-full",
        className,
      )}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden />}
      {children}
    </button>
  ),
);
Button.displayName = "Button";
