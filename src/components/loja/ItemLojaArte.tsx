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

/* ---------- Kianda: golden scallop shell over two blue swells ---------- */
const Kianda = ({ className }: ArteProps) => (
  <Svg className={className}>
    <path
      d="M3 44C8 39 12 39 17 44C22 49 26 49 31 44C36 39 40 39 45 44C50 49 54 49 59 44V60H3Z"
      fill="hsl(var(--k-blue-700))"
    />
    <path
      d="M3 51C8 46 12 46 17 51C22 56 26 56 31 51C36 46 40 46 45 51C50 56 54 56 59 51V60H3Z"
      fill="hsl(var(--k-blue-500))"
    />
    <path
      d="M20 51C22 49.4 24 49.4 26 51M38 51C40 49.4 42 49.4 44 51"
      stroke="hsl(var(--k-surface))"
      strokeWidth="2.2"
      opacity="0.85"
      {...stroke}
    />
    <path
      d="M32 47C20.5 47 12 38.5 12 28.5C12 25.5 14 23.5 17 23.5C17.5 17.5 22.5 14 27.5 16C29.5 10.5 34.5 10.5 36.5 16C41.5 14 46.5 17.5 47 23.5C50 23.5 52 25.5 52 28.5C52 38.5 43.5 47 32 47Z"
      fill="hsl(var(--k-yellow-500))"
      stroke="hsl(var(--k-yellow-700))"
      strokeWidth="3"
      {...stroke}
    />
    <path
      d="M32 41L19 27M32 41L25 21M32 41L32 17M32 41L39 21M32 41L45 27"
      stroke="hsl(var(--k-yellow-700))"
      strokeWidth="2.2"
      {...stroke}
    />
    <path
      d="M20.5 27C21.5 23.5 23.5 21.5 26 20.5"
      stroke="hsl(var(--k-surface))"
      strokeWidth="2.8"
      opacity="0.9"
      {...stroke}
    />
    <ellipse
      cx="32"
      cy="42.5"
      rx="5.2"
      ry="4.4"
      fill="hsl(var(--k-surface))"
      stroke="hsl(var(--k-yellow-700))"
      strokeWidth="2.4"
    />
    <circle cx="30.6" cy="41.4" r="1.3" fill="hsl(var(--k-yellow-500))" />
    <circle cx="8.5" cy="35" r="2.4" fill="hsl(var(--k-surface))" opacity="0.9" />
    <circle cx="55" cy="34" r="1.8" fill="hsl(var(--k-surface))" opacity="0.9" />
    <circle cx="8" cy="27" r="1.5" fill="hsl(var(--k-surface))" opacity="0.75" />
  </Svg>
);

/* ---------- Sumbi: green tortoise with a carved hexagonal shell ---------- */
const Sumbi = ({ className }: ArteProps) => (
  <Svg className={className}>
    <path
      d="M40 43H49V51C49 53.5 47 55 44.5 55C42 55 40 53.5 40 51Z"
      fill="hsl(var(--k-green-700))"
      stroke="hsl(var(--k-green-800))"
      strokeWidth="2.8"
      {...stroke}
    />
    <path
      d="M15 43H24V51C24 53.5 22 55 19.5 55C17 55 15 53.5 15 51Z"
      fill="hsl(var(--k-green-700))"
      stroke="hsl(var(--k-green-800))"
      strokeWidth="2.8"
      {...stroke}
    />
    <path
      d="M11 41L5 45.8L11.5 46.8Z"
      fill="hsl(var(--k-green-500))"
      stroke="hsl(var(--k-green-800))"
      strokeWidth="2.4"
      {...stroke}
    />
    <path
      d="M47 33C47 27.5 51 23.5 55.5 24.5C59.5 25.5 62 29.5 61.5 34.5C61 39.5 57.5 43 53.5 42.5C49.5 42 47 38.5 47 33Z"
      fill="hsl(var(--k-green-500))"
      stroke="hsl(var(--k-green-800))"
      strokeWidth="3"
      {...stroke}
    />
    <circle
      cx="56"
      cy="30.5"
      r="3.2"
      fill="hsl(var(--k-surface))"
      stroke="hsl(var(--k-green-800))"
      strokeWidth="2"
    />
    <circle cx="57" cy="30.9" r="1.4" fill="hsl(var(--k-ink))" />
    <path
      d="M53.5 37.5C55 38.6 57 38.6 58.5 37.5"
      stroke="hsl(var(--k-green-800))"
      strokeWidth="2.2"
      {...stroke}
    />
    <path
      d="M12 42C12 27 20.5 15.5 32 15.5C43.5 15.5 52 27 52 42C52 45 49.5 46.5 46.5 46.5H17.5C14.5 46.5 12 45 12 42Z"
      fill="hsl(var(--k-green-500))"
      stroke="hsl(var(--k-green-800))"
      strokeWidth="3"
      {...stroke}
    />
    <path
      d="M12 41.5C20 45 44 45 52 41.5C52 44.5 49.5 46.5 46.5 46.5H17.5C14.5 46.5 12 44.5 12 41.5Z"
      fill="hsl(var(--k-green-700))"
      stroke="hsl(var(--k-green-800))"
      strokeWidth="2.4"
      {...stroke}
    />
    <path
      d="M32 21.5L39.5 26V35L32 39.5L24.5 35V26Z"
      fill="hsl(var(--k-green-700))"
      stroke="hsl(var(--k-green-800))"
      strokeWidth="2.2"
      {...stroke}
    />
    <path
      d="M17 29.5L24.5 31.5M47 29.5L39.5 31.5M19.5 38.5L24.5 35M44.5 38.5L39.5 35M32 21.5V17"
      stroke="hsl(var(--k-green-800))"
      strokeWidth="2"
      {...stroke}
    />
    <path
      d="M32 26.5L35.6 31L32 35.5L28.4 31Z"
      fill="hsl(var(--k-yellow-500))"
      stroke="hsl(var(--k-yellow-700))"
      strokeWidth="1.6"
      {...stroke}
    />
    <path
      d="M17.5 29C19 23.5 23 19.5 28.5 18"
      stroke="hsl(var(--k-surface))"
      strokeWidth="2.8"
      opacity="0.8"
      {...stroke}
    />
  </Svg>
);

/* ---------- Pack de Músicas: wooden kissange with two floating notes ---------- */
const MusicasTradicionais = ({ className }: ArteProps) => (
  <Svg className={className}>
    <path
      d="M22 10V4.5L38 2V7.5"
      stroke="hsl(var(--k-yellow-700))"
      strokeWidth="2.8"
      {...stroke}
    />
    <ellipse
      cx="20"
      cy="11"
      rx="4.3"
      ry="3.5"
      fill="hsl(var(--k-yellow-500))"
      stroke="hsl(var(--k-yellow-700))"
      strokeWidth="2.2"
    />
    <ellipse
      cx="36"
      cy="8.5"
      rx="4.3"
      ry="3.5"
      fill="hsl(var(--k-yellow-500))"
      stroke="hsl(var(--k-yellow-700))"
      strokeWidth="2.2"
    />
    <rect
      x="16"
      y="22"
      width="32"
      height="36"
      rx="9"
      fill="hsl(var(--k-brown-500))"
      stroke="hsl(var(--k-brown-700))"
      strokeWidth="3"
    />
    <path
      d="M21 29V49"
      stroke="hsl(var(--k-brown-50))"
      strokeWidth="2.4"
      opacity="0.65"
      {...stroke}
    />
    <circle
      cx="32"
      cy="48"
      r="4"
      fill="hsl(var(--k-brown-700))"
      stroke="hsl(var(--k-brown-800))"
      strokeWidth="2"
    />
    <rect
      x="19"
      y="26"
      width="26"
      height="6"
      rx="3"
      fill="hsl(var(--k-yellow-500))"
      stroke="hsl(var(--k-yellow-700))"
      strokeWidth="2.2"
    />
    <rect x="20.2" y="32" width="2.8" height="17" rx="1.4" fill="hsl(var(--k-surface))" stroke="hsl(var(--k-line-strong))" strokeWidth="1.4" />
    <rect x="25.7" y="32" width="2.8" height="15" rx="1.4" fill="hsl(var(--k-surface))" stroke="hsl(var(--k-line-strong))" strokeWidth="1.4" />
    <rect x="31.1" y="32" width="2.8" height="13" rx="1.4" fill="hsl(var(--k-surface))" stroke="hsl(var(--k-line-strong))" strokeWidth="1.4" />
    <rect x="36.6" y="32" width="2.8" height="15" rx="1.4" fill="hsl(var(--k-surface))" stroke="hsl(var(--k-line-strong))" strokeWidth="1.4" />
    <rect x="42" y="32" width="2.8" height="17" rx="1.4" fill="hsl(var(--k-surface))" stroke="hsl(var(--k-line-strong))" strokeWidth="1.4" />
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
