/**
 * GraficoSemanal — barra vertical de XP por dia (Seg-Dom) da semana ISO actual.
 * Toque numa barra revela chip flutuante com XP e minutos. Tokens Kwendi;
 * respeita prefers-reduced-motion.
 */
import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import type { DiaResumo } from "@/hooks/useEstatisticas";
import { cn } from "@/lib/utils";

const DIAS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"] as const;

function formatarData(iso: string): string {
  try {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("pt-PT", { weekday: "long", day: "numeric", month: "long" });
  } catch {
    return iso;
  }
}

export const GraficoSemanal = ({
  dias,
  hojeIso,
}: {
  dias: DiaResumo[];
  hojeIso: string;
}) => {
  const reduce = useReducedMotion() ?? false;
  const [selecionado, setSelecionado] = useState<number | null>(null);

  const max = Math.max(1, ...dias.map((d) => d.xp));
  const hojeIdx = dias.findIndex((d) => d.data === hojeIso);

  return (
    <div className="space-y-2">
      <div
        className="flex items-end justify-between gap-1.5"
        role="group"
        aria-label="XP por dia da semana"
      >
        {dias.map((d, i) => {
          const ativo = d.xp > 0;
          const isHoje = d.data === hojeIso;
          const altura = ativo ? Math.max(12, Math.round((d.xp / max) * 100)) : 8;
          const sel = selecionado === i;
          return (
            <button
              key={d.data}
              type="button"
              onClick={() => setSelecionado(sel ? null : i)}
              aria-label={`${DIAS[i]}: ${d.xp} XP, ${Math.round(d.minutos)} minutos`}
              aria-pressed={sel}
              className="group flex min-h-12 flex-1 flex-col items-center justify-end gap-1.5 focus-visible:outline-none"
            >
              <motion.div
                initial={reduce ? false : { scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 20, delay: i * 0.05 }}
                style={{ transformOrigin: "bottom" }}
                className="relative w-full"
              >
                <div
                  className={cn(
                    "mx-auto w-full max-w-[2.25rem] rounded-k-md transition-colors",
                    isHoje
                      ? "bg-k-yellow-500 shadow-[0_0_0_2px_hsl(var(--k-yellow-500)/0.35)]"
                      : ativo
                        ? "bg-k-red-600"
                        : "bg-k-sunken",
                  )}
                  style={{ height: `${altura}%`, minHeight: `${ativo ? 10 : 6}px` }}
                />
                {sel && (
                  <motion.div
                    initial={reduce ? false : { opacity: 0, y: 6, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 22 }}
                    className="absolute -top-9 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-k-pill border border-k-line bg-k-surface px-2.5 py-1 k-caption font-extrabold text-k-ink shadow-k-rest"
                  >
                    {d.xp} XP · {Math.round(d.minutos)} min
                  </motion.div>
                )}
              </motion.div>
              <span
                className={cn(
                  "k-caption font-extrabold",
                  isHoje ? "text-k-yellow-700" : ativo ? "text-k-ink" : "text-k-ink-subtle",
                )}
              >
                {DIAS[i]}
              </span>
            </button>
          );
        })}
      </div>
      {selecionado !== null && (
        <p className="k-caption text-k-ink-muted">
          {formatarData(dias[selecionado].data)} · {dias[selecionado].xp} XP · {Math.round(dias[selecionado].minutos)} min
        </p>
      )}
      {hojeIdx >= 0 && (
        <p className="k-caption text-k-ink-subtle">
          Hoje: {dias[hojeIdx].xp} XP
        </p>
      )}
    </div>
  );
};

export default GraficoSemanal;
