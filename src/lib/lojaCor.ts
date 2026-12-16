/**
 * lojaCor — helpers de cor para a Loja.
 * As cores dos itens e categorias vêm de src/data/loja.ts como "H S% L%".
 * Estes helpers escolhem preenchimento e texto com contraste AA (≥ 4.5:1),
 * para manter os cartões coloridos antigos sem perder legibilidade.
 */

const INK_HSL = "20 16% 16%"; // --k-ink
const SURFACE_HSL = "0 0% 100%"; // --k-surface
const MIN_CONTRASTE = 4.5;

type Hsl = { h: number; s: number; l: number };

function parseHsl(cor: string): Hsl {
  const [h = 0, s = 0, l = 50] = cor
    .trim()
    .split(/\s+/)
    .map((v) => parseFloat(v));
  return { h, s, l };
}

function luminancia({ h, s, l }: Hsl): number {
  const H = ((h % 360) + 360) % 360;
  const S = Math.max(0, Math.min(100, s)) / 100;
  const L = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * L - 1)) * S;
  const x = c * (1 - Math.abs(((H / 60) % 2) - 1));
  const m = L - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (H < 60) [r, g, b] = [c, x, 0];
  else if (H < 120) [r, g, b] = [x, c, 0];
  else if (H < 180) [r, g, b] = [0, c, x];
  else if (H < 240) [r, g, b] = [0, x, c];
  else if (H < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const lin = (v: number) =>
    v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  return 0.2126 * lin(r + m) + 0.7152 * lin(g + m) + 0.0722 * lin(b + m);
}

const L_INK = luminancia(parseHsl(INK_HSL));
const L_SURFACE = luminancia(parseHsl(SURFACE_HSL));

function contraste(a: number, b: number): number {
  const claro = Math.max(a, b);
  const escuro = Math.min(a, b);
  return (claro + 0.05) / (escuro + 0.05);
}

/** Deep shade of an item or category colour, for icons and small text on light tints. */
export function corIcone(cor: string): string {
  const { h, s } = parseHsl(cor);
  return `hsl(${h} ${s}% 30%)`;
}

/** True when surface (white) text is the readable choice on this fill. */
export function usarTextoClaro(cor: string): boolean {
  return contraste(L_SURFACE, luminancia(parseHsl(cor))) >= MIN_CONTRASTE;
}

export interface BotaoCor {
  background: string;
  color: string;
  boxShadow: string;
}

/**
 * Solid colour button (fill, label colour, 3D edge) that keeps AA contrast.
 * If neither white nor ink reaches 4.5:1 on the item colour, lightness is
 * nudged a little until it does. Hue and saturation stay the same.
 */
export function botaoPorContraste(cor: string): BotaoCor {
  const base = parseHsl(cor);
  let L = luminancia(base);
  let cSurface = contraste(L_SURFACE, L);
  let cInk = contraste(L_INK, L);
  let ajustada = cor;

  if (cSurface < MIN_CONTRASTE && cInk < MIN_CONTRASTE) {
    const usarClaro = cSurface > cInk;
    let l = base.l;
    for (let i = 0; i < 25; i++) {
      l = Math.max(20, Math.min(86, l + (usarClaro ? -2 : 2)));
      const cand = luminancia({ ...base, l });
      const ok = usarClaro
        ? contraste(L_SURFACE, cand) >= MIN_CONTRASTE
        : contraste(L_INK, cand) >= MIN_CONTRASTE;
      if (ok) break;
      if ((usarClaro && l <= 20) || (!usarClaro && l >= 86)) break;
    }
    ajustada = `${base.h} ${base.s}% ${l}%`;
    L = luminancia(parseHsl(ajustada));
    cSurface = contraste(L_SURFACE, L);
    cInk = contraste(L_INK, L);
  }

  const usarClaro = cSurface >= cInk;
  return {
    background: `hsl(${ajustada})`,
    color: usarClaro ? "hsl(var(--k-surface))" : "hsl(var(--k-ink))",
    boxShadow: `0 4px 0 hsl(${ajustada} / 0.55)`,
  };
}
