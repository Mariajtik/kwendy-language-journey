/**
 * UnidadeCardFechado.tsx
 * ----------------------
 * Compact card for a unit that is not open yet: module/unidade, title and
 * one button that opens the lesson path in place.
 * Module colour is a 4 px accent only; the surface stays on the paper theme.
 */

import { BookOpen, ChevronDown } from "lucide-react";
import type { Modulo, Unidade } from "@/data/curriculo";

type Props = {
  modulo: Modulo;
  unidade: Unidade;
  expandida?: boolean;
  onToggle: (unidadeId: string) => void;
};

const UnidadeCardFechado = ({ modulo, unidade, expandida, onToggle }: Props) => (
  <div className="mt-2 flex items-center justify-between gap-3 rounded-k-md border border-k-line bg-k-surface pr-2">
    <div className="flex min-w-0 items-center gap-3">
      <span
        aria-hidden
        className="h-14 w-1.5 flex-shrink-0 rounded-r-k-pill"
        style={{ background: `hsl(${modulo.cor})` }}
      />
      <div className="min-w-0 py-2">
        <p className="k-caption text-k-ink-subtle">
          Módulo {modulo.numero} · Unidade {unidade.numero}
        </p>
        <p className="k-body mt-0.5 leading-snug text-k-ink">{unidade.titulo}</p>
      </div>
    </div>
    <button
      type="button"
      onClick={() => onToggle(unidade.id)}
      aria-label={expandida ? `Fechar ${unidade.titulo}` : `Ver lições: ${unidade.titulo}`}
      aria-expanded={!!expandida}
      className="grid h-12 w-12 flex-shrink-0 place-items-center rounded-k-md border border-k-line bg-k-paper text-k-ink-muted transition-colors duration-kfast hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
    >
      {expandida ? (
        <ChevronDown className="h-5 w-5" strokeWidth={2.5} aria-hidden />
      ) : (
        <BookOpen className="h-5 w-5" strokeWidth={2.5} aria-hidden />
      )}
    </button>
  </div>
);

export default UnidadeCardFechado;
