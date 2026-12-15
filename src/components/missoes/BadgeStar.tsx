/**
 * BadgeStar — SVG badge circular com estrela central.
 * Substitui PNGs externos (sem corte) e dá variantes coloridas + bloqueada.
 * Cores vêm dos tokens semânticos (DESIGN.md §1); usa `hsl(var(--k-*))`.
 */
import type { BadgeCor } from "@/data/conquistas";

interface Props {
  cor?: BadgeCor;
  locked?: boolean;
  className?: string;
}

const PALETTES: Record<BadgeCor, { top: string; bottom: string; ring: string }> = {
  vermelha: { top: "hsl(var(--k-red-500))", bottom: "hsl(var(--k-red-600))", ring: "hsl(var(--k-red-700))" },
  laranja: { top: "hsl(var(--k-orange-500))", bottom: "hsl(var(--k-brown-500))", ring: "hsl(var(--k-brown-700))" },
  "laranja-escuro": { top: "hsl(var(--k-orange-500))", bottom: "hsl(var(--k-brown-500))", ring: "hsl(var(--k-brown-700))" },
  verde: { top: "hsl(var(--k-green-500))", bottom: "hsl(var(--k-green-700))", ring: "hsl(var(--k-green-800))" },
  azul: { top: "hsl(var(--k-blue-500))", bottom: "hsl(var(--k-blue-700))", ring: "hsl(var(--k-blue-700))" },
  rosa: { top: "hsl(var(--k-pink-500))", bottom: "hsl(var(--k-red-500))", ring: "hsl(var(--k-red-700))" },
  roxa: { top: "hsl(var(--k-purple-500))", bottom: "hsl(var(--k-purple-500))", ring: "hsl(var(--k-brown-700))" },
  branca: { top: "hsl(var(--k-surface))", bottom: "hsl(var(--k-line))", ring: "hsl(var(--k-line-strong))" },
};

const LOCKED = {
  top: "hsl(var(--k-line))",
  bottom: "hsl(var(--k-line-strong))",
  ring: "hsl(var(--k-ink-subtle))",
};

const BadgeStar = ({ cor = "vermelha", locked = false, className = "" }: Props) => {
  const p = locked ? LOCKED : PALETTES[cor];
  const id = `bg-${cor}-${locked ? "lock" : "on"}`;
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.top} />
          <stop offset="100%" stopColor={p.bottom} />
        </linearGradient>
      </defs>
      {/* sombra base */}
      <ellipse cx="50" cy="93" rx="32" ry="4" fill="hsl(var(--k-scrim) / 0.12)" />
      {/* anel externo */}
      <circle cx="50" cy="48" r="42" fill={p.ring} />
      {/* corpo do badge */}
      <circle cx="50" cy="46" r="40" fill={`url(#${id})`} />
      {/* highlight superior */}
      <ellipse cx="50" cy="28" rx="26" ry="10" fill="hsl(var(--k-surface) / 0.35)" />
      {/* estrela 5 pontas branca */}
      <path
        d="M50 26 L57.6 41.4 L74.6 43.9 L62.3 55.9 L65.2 72.9 L50 64.9 L34.8 72.9 L37.7 55.9 L25.4 43.9 L42.4 41.4 Z"
        fill={locked ? "hsl(var(--k-surface) / 0.55)" : "hsl(var(--k-surface))"}
        stroke={locked ? "hsl(var(--k-scrim) / 0.08)" : "hsl(var(--k-scrim) / 0.06)"}
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default BadgeStar;
