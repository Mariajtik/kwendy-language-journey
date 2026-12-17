/**
 * ItemLojaArte — 2.5D micro-illustrations for the Loja and Mochila.
 * Each item has a chunky, multi-tone SVG figure built from Kwendi colour
 * tokens, so shop cards read as game art instead of generic line icons.
 */
import type { ComponentType } from "react";
import { cn } from "@/lib/utils";
import KwendiIcon from "@/components/icons/KwendiIcon";
import type { ItemId } from "@/data/loja";

type ArteProps = { className?: string };

const Svg = ({
  className,
  children,
}: ArteProps & { children: React.ReactNode }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    className={cn("shrink-0", className)}
    aria-hidden
  >
    {children}
  </svg>
);

const stroke = {
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
};

/* ---------- Manter Chama: icy crystal around a yellow flame ---------- */
const ManterChama = ({ className }: ArteProps) => (
  <Svg className={className}>
    <path
      d="M32 5L52 16V40L32 57L12 40V16L32 5Z"
      fill="hsl(var(--k-blue-50))"
      stroke="hsl(var(--k-blue-700))"
      strokeWidth="2.6"
      {...stroke}
    />
    <path d="M32 5L52 16V40L32 57V30L32 5Z" fill="hsl(var(--k-blue-500))" opacity="0.24" />
    <path
      d="M32 5V30M12 16L32 30L52 16"
      stroke="hsl(var(--k-blue-500))"
      strokeWidth="2"
      opacity="0.7"
      {...stroke}
    />
    <path d="M18 22L24 25" stroke="hsl(var(--k-surface))" strokeWidth="2.6" {...stroke} />
    <path
      d="M32 20C37 25 42 29 42 36C42 43 37.5 48 32 48C26.5 48 22 43 22 36C22 32 25 28 27 24C28 27 29.5 28 30 27C30 24 30.5 22 32 20Z"
      fill="hsl(var(--k-yellow-500))"
      stroke="hsl(var(--k-yellow-700))"
      strokeWidth="2"
      {...stroke}
    />
    <path
      d="M32 34C34.5 37 36 39 36 42C36 45 34 47 32 47C30 47 28 45 28 42C28 39.5 30 37 32 34Z"
      fill="hsl(var(--k-orange-500))"
    />
  </Svg>
);

/* ---------- Dobrador de XP: glossy bolt with a glowing star badge ---------- */
const DobradorXp = ({ className }: ArteProps) => (
  <span className={cn("relative inline-grid shrink-0 place-items-center", className)} aria-hidden>
    <KwendiIcon
      name="raioxp"
      className="h-[78%] w-[78%] drop-shadow-[0_2px_0_hsl(var(--k-yellow-700))]"
    />
    <span className="absolute -right-0.5 -top-0.5 grid h-[44%] w-[44%] place-items-center rounded-k-pill border-2 border-k-yellow-700 bg-k-yellow-500 text-k-surface shadow-[0_2px_0_hsl(var(--k-yellow-700))]">
      <svg viewBox="0 0 16 16" fill="currentColor" className="h-[72%] w-[72%]">
        <path d="M8 1.5l1.9 4.2 4.6.5-3.4 3.1 1 4.5L8 11.5 3.9 13.8l1-4.5L1.5 6.2l4.6-.5L8 1.5z" />
      </svg>
    </span>
  </span>
);

/* ---------- Dica Extra: glowing golden bulb ---------- */
const DicaExtra = ({ className }: ArteProps) => (
  <Svg className={className}>
    <path
      d="M32 5V9M11 14L14 17M53 14L50 17M6 32H10M54 32H58"
      stroke="hsl(var(--k-yellow-500))"
      strokeWidth="3"
      {...stroke}
    />
    <path
      d="M32 12C22 12 15 19 15 28C15 35 20 39 23 44V47H41V44C44 39 49 35 49 28C49 19 42 12 32 12Z"
      fill="hsl(var(--k-yellow-500))"
      stroke="hsl(var(--k-yellow-700))"
      strokeWidth="3"
      {...stroke}
    />
    <path
      d="M24 25C25 20.5 28 18 32 18"
      stroke="hsl(var(--k-surface))"
      strokeWidth="3.4"
      {...stroke}
      opacity="0.9"
    />
    <path
      d="M27 33L32 28L37 33"
      stroke="hsl(var(--k-orange-500))"
      strokeWidth="2.6"
      {...stroke}
    />
    <path
      d="M24 47H40V52C40 55.5 36.5 58 32 58C27.5 58 24 55.5 24 52V47Z"
      fill="hsl(var(--k-brown-500))"
      stroke="hsl(var(--k-brown-700))"
      strokeWidth="2.6"
      {...stroke}
    />
    <path
      d="M26 52H38M28 55.5H36"
      stroke="hsl(var(--k-brown-50))"
      strokeWidth="2"
      {...stroke}
    />
  </Svg>
);

/* ---------- Vida Extra: glossy red heart ---------- */
const VidaExtra = ({ className }: ArteProps) => (
  <Svg className={className}>
    <path
      d="M32 55C32 55 8 41 8 24C8 15.5 14.5 9 22.5 9C27 9 30.5 11.5 32 14.5C33.5 11.5 37 9 41.5 9C49.5 9 56 15.5 56 24C56 41 32 55 32 55Z"
      fill="hsl(var(--k-red-500))"
      stroke="hsl(var(--k-red-700))"
      strokeWidth="3"
      {...stroke}
    />
    <path
      d="M20 20C21.8 16.5 24.8 14.5 28.5 14.5"
      stroke="hsl(var(--k-surface))"
      strokeWidth="3.6"
      {...stroke}
      opacity="0.85"
    />
    <path
      d="M44 43C47 39.5 49.5 35 50.5 30.5"
      stroke="hsl(var(--k-red-700))"
      strokeWidth="2.6"
      {...stroke}
      opacity="0.45"
    />
  </Svg>
);

/* ---------- Pacote de Fragmentos: purple puzzle piece ---------- */
const PacoteFragmentos = ({ className }: ArteProps) => (
  <Svg className={className}>
    <path
      d="M12 24A6 6 0 0 1 18 18H24A8 8 0 1 1 40 18H44A6 6 0 0 1 50 24V26A8 8 0 1 1 50 42V44A6 6 0 0 1 44 50H18A6 6 0 0 1 12 44Z"
      fill="hsl(var(--k-purple-500))"
      stroke="hsl(var(--k-purple-700))"
      strokeWidth="3"
      {...stroke}
    />
    <path
      d="M18 27C20 23.5 23.5 22 27.5 22.5"
      stroke="hsl(var(--k-surface))"
      strokeWidth="3.2"
      {...stroke}
      opacity="0.8"
    />
    <path
      d="M27 35L32 30L37 35L32 40L27 35Z"
      fill="hsl(var(--k-yellow-500))"
      stroke="hsl(var(--k-yellow-700))"
      strokeWidth="1.8"
      {...stroke}
    />
    <path
      d="M39 23L42 20L45 23L42 26L39 23Z"
      fill="hsl(var(--k-yellow-500))"
    />
  </Svg>
);

/* ---------- Kianda: golden sea-crest shell over emerald waves ---------- */
const Kianda = ({ className }: ArteProps) => (
  <Svg className={className}>
    <path
      d="M5 43C11 37 15 49 21 43C27 37 31 49 37 43C43 37 47 49 53 43C55 42 58 43 59 45V59H5Z"
      fill="hsl(var(--k-blue-500))"
    />
    <path
      d="M5 49C11 43 15 55 21 49C27 43 31 55 37 49C43 43 47 55 53 49C55 48 58 49 59 51V59H5Z"
      fill="hsl(var(--k-green-500))"
    />
    <path
      d="M32 45C20 45 11 37 11 27C11 20 17 16 23 18C24 12 40 12 41 18C47 16 53 20 53 27C53 37 44 45 32 45Z"
      fill="hsl(var(--k-yellow-500))"
      stroke="hsl(var(--k-yellow-700))"
      strokeWidth="2.8"
      {...stroke}
    />
    <path
      d="M32 42L20 24M32 42L26 20M32 42V18M32 42L38 20M32 42L44 24"
      stroke="hsl(var(--k-yellow-700))"
      strokeWidth="2"
      {...stroke}
    />
    <path
      d="M20 24C21 20 23.5 18.5 26 19"
      stroke="hsl(var(--k-surface))"
      strokeWidth="2.6"
      {...stroke}
      opacity="0.85"
    />
    <circle
      cx="32"
      cy="43"
      r="4.2"
      fill="hsl(var(--k-surface))"
      stroke="hsl(var(--k-yellow-700))"
      strokeWidth="2"
    />
  </Svg>
);

/* ---------- Sumbi: tortoise shell with geometric carvings ---------- */
const Sumbi = ({ className }: ArteProps) => (
  <Svg className={className}>
    <rect x="14" y="44" width="9" height="9" rx="3" fill="hsl(var(--k-green-700))" />
    <rect x="41" y="44" width="9" height="9" rx="3" fill="hsl(var(--k-green-700))" />
    <circle
      cx="55"
      cy="35"
      r="6.5"
      fill="hsl(var(--k-green-500))"
      stroke="hsl(var(--k-green-800))"
      strokeWidth="2.6"
    />
    <circle cx="57" cy="33.5" r="1.3" fill="hsl(var(--k-ink))" />
    <path
      d="M7 39C7 24.5 18 13 32 13C46 13 57 24.5 57 39C57 43 53.5 45 49 45H15C10.5 45 7 43 7 39Z"
      fill="hsl(var(--k-green-500))"
      stroke="hsl(var(--k-green-800))"
      strokeWidth="3"
      {...stroke}
    />
    <path
      d="M32 21L41.5 26.5V37.5L32 43L22.5 37.5V26.5L32 21Z"
      fill="hsl(var(--k-green-700))"
      stroke="hsl(var(--k-yellow-500))"
      strokeWidth="2.4"
      {...stroke}
    />
    <path
      d="M32 27.5L36 32L32 36.5L28 32L32 27.5Z"
      fill="hsl(var(--k-yellow-500))"
    />
    <path
      d="M19 28L22.5 30M44.5 30L41 28M16.5 38H21M47.5 38H43"
      stroke="hsl(var(--k-yellow-500))"
      strokeWidth="2.2"
      {...stroke}
    />
    <path
      d="M15 29C16.5 23.5 21 19.5 26.5 18"
      stroke="hsl(var(--k-surface))"
      strokeWidth="2.6"
      {...stroke}
      opacity="0.75"
    />
  </Svg>
);

/* ---------- Músicas Tradicionais: wooden kissange (thumb piano) ---------- */
const MusicasTradicionais = ({ className }: ArteProps) => (
  <Svg className={className}>
    <rect
      x="18"
      y="8"
      width="28"
      height="48"
      rx="8"
      fill="hsl(var(--k-brown-500))"
      stroke="hsl(var(--k-brown-700))"
      strokeWidth="3"
    />
    <path
      d="M23 17V43"
      stroke="hsl(var(--k-brown-50))"
      strokeWidth="2.4"
      {...stroke}
      opacity="0.7"
    />
    <circle cx="32" cy="45" r="4.4" fill="hsl(var(--k-brown-700))" />
    <rect
      x="21"
      y="14"
      width="22"
      height="5.5"
      rx="2.5"
      fill="hsl(var(--k-yellow-500))"
      stroke="hsl(var(--k-yellow-700))"
      strokeWidth="2"
    />
    <rect x="23" y="19" width="2.6" height="21" rx="1.3" fill="hsl(var(--k-surface))" stroke="hsl(var(--k-line-strong))" strokeWidth="1.4" />
    <rect x="27.6" y="19" width="2.6" height="19" rx="1.3" fill="hsl(var(--k-surface))" stroke="hsl(var(--k-line-strong))" strokeWidth="1.4" />
    <rect x="32.2" y="19" width="2.6" height="17" rx="1.3" fill="hsl(var(--k-surface))" stroke="hsl(var(--k-line-strong))" strokeWidth="1.4" />
    <rect x="36.8" y="19" width="2.6" height="19" rx="1.3" fill="hsl(var(--k-surface))" stroke="hsl(var(--k-line-strong))" strokeWidth="1.4" />
    <rect x="41.4" y="19" width="2.6" height="21" rx="1.3" fill="hsl(var(--k-surface))" stroke="hsl(var(--k-line-strong))" strokeWidth="1.4" />
    <circle cx="21" cy="12" r="2" fill="hsl(var(--k-red-500))" />
    <circle cx="43" cy="12" r="2" fill="hsl(var(--k-red-500))" />
  </Svg>
);

/* ---------- Mais Curiosidades: crimson ribbon with golden star medal ---------- */
const CuriosidadesExtra = ({ className }: ArteProps) => (
  <Svg className={className}>
    <path
      d="M22 4L32 22L26.5 25L15 9L22 4Z"
      fill="hsl(var(--k-red-500))"
      stroke="hsl(var(--k-red-700))"
      strokeWidth="2.2"
      {...stroke}
    />
    <path
      d="M42 4L32 22L37.5 25L49 9L42 4Z"
      fill="hsl(var(--k-red-500))"
      stroke="hsl(var(--k-red-700))"
      strokeWidth="2.2"
      {...stroke}
    />
    <circle
      cx="32"
      cy="37"
      r="19"
      fill="hsl(var(--k-yellow-500))"
      stroke="hsl(var(--k-yellow-700))"
      strokeWidth="3"
    />
    <path
      d="M18 29C20 23 25 19.5 31 19"
      stroke="hsl(var(--k-surface))"
      strokeWidth="3"
      {...stroke}
      opacity="0.85"
    />
    <path
      d="M32 23.5L36.3 32.2L45.8 33.6L38.9 40.3L40.5 49.8L32 45.3L23.5 49.8L25.1 40.3L18.2 33.6L27.7 32.2L32 23.5Z"
      fill="hsl(var(--k-surface))"
      stroke="hsl(var(--k-yellow-700))"
      strokeWidth="2"
      {...stroke}
    />
  </Svg>
);

const ARTES: Record<ItemId, ComponentType<ArteProps>> = {
  "manter-chama": ManterChama,
  "dobrador-xp": DobradorXp,
  "dica-extra": DicaExtra,
  "vida-extra": VidaExtra,
  "pacote-fragmentos": PacoteFragmentos,
  "desbloqueio-kianda": Kianda,
  "desbloqueio-sumbi": Sumbi,
  "musicas-tradicionais": MusicasTradicionais,
  "curiosidades-extra": CuriosidadesExtra,
  "bau-comum": CuriosidadesExtra,
  "bau-raro": CuriosidadesExtra,
  "bau-lendario": CuriosidadesExtra,
};

export const ItemLojaArte = ({ id, className }: { id: ItemId } & ArteProps) => {
  const Arte = ARTES[id] ?? CuriosidadesExtra;
  return <Arte className={className} />;
};

export default ItemLojaArte;
