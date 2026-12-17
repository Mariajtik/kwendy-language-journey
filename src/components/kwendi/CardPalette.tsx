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
import KwendiIcon, { type KwendiIconName } from "@/components/icons/KwendiIcon";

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
    edge: "hsl(var(--k-purple-700))",
    ink: "hsl(var(--k-ink))",
  },
  premium: {
    fill: "hsl(var(--k-brown-500))",
    edge: "hsl(var(--k-brown-700))",
    ink: "hsl(var(--k-surface))",
  },
};

/** Icon markup for each feature. Stroke 2.5, same line weight as the app. */
const PATH: Record<FeatureTone, React.ReactNode> = {
  shield: (
    <>
      {/* Masquerade mask for Modo Furtivo */}
      <path d="M3 9c0-2 2-3.5 4.5-3.5 1.6 0 2.7.7 4.5.7s2.9-.7 4.5-.7C19 5.5 21 7 21 9c0 3.5-2.5 8-5.5 8-1.8 0-2.4-2-3.5-2s-1.7 2-3.5 2C5.5 17 3 12.5 3 9Z" />
      <path d="M7.5 10.5c.8-.7 2-.7 2.8 0" />
      <path d="M13.7 10.5c.8-.7 2-.7 2.8 0" />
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
      {/* Book with the letter A and sound waves */}
      <path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v17H7.5A2.5 2.5 0 0 0 5 21.5v-17Z" />
      <path d="M5 19.5A2.5 2.5 0 0 1 7.5 17H19" />
      <path d="M8.5 13.5 10.5 8l2 5.5M9.2 12h2.6" />
      <path d="M15.5 10c.7.7.7 1.9 0 2.6M17.5 8.5c1.5 1.5 1.5 3.9 0 5.4" />
    </>
  ),
  drum: (
    <>
      {/* Cylinder drum with rope band and lacing */}
      <ellipse cx="12" cy="6" rx="7" ry="2.5" />
      <path d="M5 6v11c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6" />
      <path d="M5 10.5c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5" />
      <path d="M8 13.5 9.5 18M12 13.5V18M16 13.5 14.5 18" />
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
      {/* Crown */}
      <path d="M3.5 16.5 2.5 7.5l5 3.5L12 5l4.5 6 5-3.5-1 9H3.5Z" />
      <path d="M5 20h14" />
    </>
  ),
};

/** Tones that use a bespoke 2.5D illustration from the Kwendi icon set. */
const ARTE: Partial<Record<FeatureTone, KwendiIconName>> = {
  shield: "mascara",
  drum: "tambor",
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
      {children ? children : ARTE[tone] ? (
        <KwendiIcon name={ARTE[tone]!} className="h-[72%] w-[72%]" />
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke={t.ink} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className={iconClassName}>
          {PATH[tone]}
        </svg>
      )}
    </span>
  );
};

export default CardPalette;