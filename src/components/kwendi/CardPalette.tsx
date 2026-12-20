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
  // Modo Furtivo: noite calma (índigo) em vez de vermelho de alerta.
  shield: {
    fill: "hsl(var(--k-indigo-500))",
    edge: "hsl(var(--k-indigo-700))",
    ink: "hsl(var(--k-indigo-50))",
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

/** Bespoke 2.5D artwork for each feature. */
const ARTE: Record<FeatureTone, KwendiIconName> = {
  shield: "mascara",
  book: "livro",
  dictionary: "dicionario",
  drum: "tambor",
  gem: "diamante",
  premium: "coroa",
};

export type CardPaletteTone = FeatureTone;

export const CardPalette = ({
  tone,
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
        <KwendiIcon name={ARTE[tone]} className="h-[72%] w-[72%]" />
      )}
    </span>
  );
};

export default CardPalette;
