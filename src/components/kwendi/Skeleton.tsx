/** Skeleton — loading placeholder. Never use a full-screen spinner. */
import { cn } from "@/lib/utils";

export const Skeleton = ({ className }: { className?: string }) => (
  <div aria-hidden className={cn("animate-pulse rounded-k-sm bg-k-sunken motion-reduce:animate-none", className)} />
);
