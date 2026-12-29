/**
 * Heatmap — grelha 7 linhas × N semanas com eixos, selecção por toque e legenda.
 * Tokens Kwendi; respeita reduce-motion.
 */
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { DiaResumo } from "@/hooks/useEstatisticas";
import { cn } from "@/lib/utils";

function cor(xp: number): string {
  if (xp <= 0) return "hsl(var(--k-sunken))";
  if (xp < 20) return "hsl(var(--k-red-600) / 0.22)";
  if (xp < 50) return "hsl(var(--k-red-600) / 0.45)";
  if (xp < 100) return "hsl(var(--k-red-600) / 0.7)";
  return "hsl(var(--k-red-600))";
}

const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const DIAS_SEMANA = ["S", "T", "Q", "Q", "S", "S", "D"];

function formatarData(iso: string): string {
  try {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("pt-PT", { weekday: "long", day: "numeric", month: "long" });
  } catch {
    return iso;
  }
}

const Heatmap = ({ dias }: { dias: DiaResumo[] }) => {
  const reduce = useReducedMotion() ?? false;
  const [sel, setSel] = useState<number | null>(null);

  const semanas = Math.ceil(dias.length / 7);
  const cell = 12;
  const gap = 3;
  const width = semanas * (cell + gap);
  const height = 7 * (cell + gap);

  // Agrupa semanas consecutivas do mesmo mês.
  type GrupoMes = { mes: string; semanas: number };
  const gruposMes: GrupoMes[] = [];
  let ultimoMes = -1;
  for (let s = 0; s < semanas; s++) {
    const idx = s * 7;
    const d = dias[idx];
    if (!d) continue;
    const m = new Date(d.data + "T00:00:00").getMonth();
    if (m !== ultimoMes) {
      gruposMes.push({ mes: MESES[m], semanas: 1 });
      ultimoMes = m;
    } else if (gruposMes.length > 0) {
      gruposMes[gruposMes.length - 1].semanas += 1;
    }
  }

  const selecionado = sel !== null ? dias[sel] : null;

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {/* Eixo de dias da semana */}
        <div
          className="flex flex-col justify-between py-0.5"
          style={{ height }}
          aria-hidden
        >
          {[0, 2, 4].map((linha) => (
            <span
              key={linha}
              className="k-caption text-k-ink-subtle"
              style={{ lineHeight: `${cell}px` }}
            >
              {DIAS_SEMANA[linha]}
            </span>
          ))}
        </div>

        <div className="flex-1 overflow-x-auto scrollbar-none">
          {/* Etiquetas de mês */}
          <div className="mb-1 flex" style={{ width }}>
            {gruposMes.map((g, i) => (
              <div
                key={i}
                style={{ width: g.semanas * (cell + gap) - gap }}
                className="k-caption text-k-ink-subtle"
              >
                {g.mes}
              </div>
            ))}
          </div>
          <svg
            width={width}
            height={height}
            role="grid"
            aria-label="Mapa de calor de actividade"
          >
            {dias.map((d, i) => {
              const semana = Math.floor(i / 7);
              const linha = i % 7;
              const isSel = sel === i;
              return (
                <motion.rect
                  key={d.data}
                  role="gridcell"
                  aria-label={`${formatarData(d.data)}: ${d.xp} XP, ${Math.round(d.minutos)} minutos`}
                  tabIndex={0}
                  x={semana * (cell + gap)}
                  y={linha * (cell + gap)}
                  width={cell}
                  height={cell}
                  rx={2}
                  fill={cor(d.xp)}
                  initial={false}
                  animate={isSel ? { scale: 1.35 } : { scale: 1 }}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 18 }}
                  style={{ transformOrigin: "center", cursor: "pointer", outline: isSel ? "2px solid hsl(var(--k-red-600))" : "none" }}
                  onClick={() => setSel(isSel ? null : i)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSel(isSel ? null : i);
                    }
                  }}
                />
              );
            })}
          </svg>
        </div>
      </div>

      {/* Mini resumo */}
      <div className="min-h-[1.5rem]">
        {selecionado ? (
          <p className="k-caption text-k-ink">
            {formatarData(selecionado.data)} · {selecionado.xp} XP · {Math.round(selecionado.minutos)} minutos
          </p>
        ) : (
          <p className="k-caption text-k-ink-subtle">Toca num dia para ver detalhes</p>
        )}
      </div>

      {/* Legenda */}
      <div className="flex items-center gap-2">
        <span className="k-caption text-k-ink-subtle">Menos</span>
        <div className="flex gap-1">
          {[0, 0.22, 0.45, 0.7, 1].map((o, i) => (
            <span
              key={i}
              className="h-3 w-3 rounded-sm"
              style={{
                background:
                  i === 0
                    ? "hsl(var(--k-sunken))"
                    : `hsl(var(--k-red-600) / ${[0.22, 0.45, 0.7, 1][i - 1]})`,
              }}
              aria-hidden
            />
          ))}
        </div>
        <span className="k-caption text-k-ink-subtle">Mais</span>
      </div>
    </div>
  );
};

export default Heatmap;
