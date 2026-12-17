/**
 * CardPaleta.tsx
 * --------------
 * Six small icon blocks, one per feature of the app. Each block is a
 * "game piece": a saturated 500 step colour with a darker 4 px edge under it.
 * Pressing drops the block onto its edge, like a Duolingo button.
 *
 * Colours come from the Kwendi tokens only. The ink is a deep, dark step of
 * the same hue, so text and icons keep a strong contrast on the fill.
 */
import * as React from "react";
import { cn } from "@/lib/utils";

export type FeatureTone =
  | "shield"
  | "book"
  | "dictionary"
  | "drum"
  | "gem"
  | "premium";

type Tones = { fill: string; edge: string; ink: string };

const TONE: Record<FeatureTone, Tones> = {
  shield: {
    fill: "hsl(var(--k-red-500))",
    edge: "hsl(var(--k-red-700))",
    ink: "hsl(var(--k-red-700))",
  },
  book: {
    fill: "hsl(var(--k-green-500))",
    edge: "hsl(var(--k-green-700))",
    ink: "hsl(var(--k-green-800))",
  },
  dictionary: {
    fill: "hsl(var(--k-blue-500))",
    edge: "hsl(var(--k-blue-700))",
    ink: "hsl(var(--k-blue-700))",
  },
  drum: {
    fill: "hsl(var(--k-yellow-500))",
    edge: "hsl(var(--k-yellow-700))",
    ink: "hsl(var(--k-yellow-800))",
  },
  gem: {
    fill: "hsl(var(--k-purple-500))",
    edge: "hsl(var(--k-purple-500))",
    ink: "hsl(var(--k-ink))",
  },
  premium: {
    fill: "hsl(var(--k-brown-700))",
    edge: "hsl(var(--k-brown-700))",
    ink: "hsl(var(--k-ink))",
  },
};

/** Icon markup for each feature. Stroke 2.5, same line weight as the app. */
const PATH: Record<FeatureTone, React.ReactNode> = {
  shield: (
    <>
      <path d="M12 3 5 6v6c0 4.4 3 7.7 7 9 4-1.3 7-4.6 7-9V6l-7-3Z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  book: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z" />
      <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20" />
      <path d="M8 7h6M8 10h4" />
    </>
  ),
  dictionary: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
      <path d="M8.5 11h5M11 8.5v5" />
    </>
  ),
  drum: (
    <>
      <ellipse cx="12" cy="15.5" rx="8" ry="3.5" />
      <path d="M4 15.5v3a8 3.5 0 0 0 16 0v-3" />
      <path d="M12 12v-2.5M9 8l-1-1.5M15 8l1-1.5" />
    </>
  ),
  gem: (
    <>
      <path d="M6 3h12l4 6-10 12L2 9l4-6Z" />
      <path d="M2 9h20M9 3l3 6 3-6M12 15v6" />
    </>
  ),
  premium: (
    <>
      <path d="m12 3 2.6 5.3 5.9.9-4.2 4.1 1 5.8-5.3-2.8-5.3 2.8 1-5.8-4.2-4.1 5.9-.9L12 3Z" />
      <path d="M12 16.5v3" />
    </>
  ),
};

export type CardPaletteTone = FeatureTone;

export const CardPalette = ({
  tone,
  iconClassName = "h-6 w-6",
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone: FeatureTone; iconClassName?: string }) => {
  const t = TONE[tone];
  return (
    <span
      {...props}
      className={cn(
        "relative grid shrink-0 place-items-center rounded-k-sm p-2",
        "transition-[transform,background-color] duration-kfast ease-[var(--k-ease-standard)]",
        "hover:-translate-y-0.5 hover:brightness-[1.03]",
        "active:translate-y-1 active:brightness-[0.97] motion-reduce:transform-none",
        className,
      )}
      style={{ background: t.fill, boxShadow: `0 4px 0 ${t.edge}` }}
      aria-hidden
    >
      {children ? children : (
        <svg viewBox="0 0 24 24" fill="none" stroke={t.ink} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className={iconClassName}>
          {PATH[tone]}
        </svg>
      )}
    </span>
  );
};

export default CardPalette;