/**
 * SemanaOfensiva — faixa horizontal S T Q Q S S D. Marca com chama os
 * dias em que houve pelo menos uma lição concluída na semana ISO actual.
 * Toque num dia dispara som+haptic. Tokens Kwendi; respeita reduce-motion.
 */
import { motion, useReducedMotion } from "framer-motion";
import KwendiIcon from "@/components/icons/KwendiIcon";
import { Card } from "@/components/kwendi/Card";
import { cn } from "@/lib/utils";
import { useEstatisticas } from "@/hooks/useEstatisticas";

const DIAS_ISO_ORDEM = ["seg", "ter", "qua", "qui", "sex", "sab", "dom"] as const;
const ROTULOS: Record<(typeof DIAS_ISO_ORDEM)[number], string> = {
  seg: "S",
  ter: "T",
  qua: "Q",
  qui: "Q",
  sex: "S",
  sab: "S",
  dom: "D",
};

function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function inicioSemana(ref: Date): Date {
  const d = new Date(ref);
  d.setHours(0, 0, 0, 0);
  const dow = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - dow);
  return d;
}

function vibrarSuave() {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(15);
  } catch {
    /* noop */
  }
}

const SemanaOfensiva = ({ titulo = "Esta semana" }: { titulo?: string }) => {
  const { dados } = useEstatisticas();
  const reduce = useReducedMotion() ?? false;
  const hoje = new Date();
  const ini = inicioSemana(hoje);
  const ativos = new Set(dados.diasAtivosSemana);
  const hojeIso = toISODate(hoje);

  return (
    <Card tone="flat" className="px-4 py-3">
      <p className="k-overline mb-2 text-k-ink-subtle">{titulo}</p>
      <div className="flex items-center justify-between gap-1">
        {DIAS_ISO_ORDEM.map((chave, idx) => {
          const d = new Date(ini);
          d.setDate(ini.getDate() + idx);
          const iso = toISODate(d);
          const aceso = ativos.has(iso);
          const isHoje = iso === hojeIso;
          return (
            <button
              key={chave}
              type="button"
              onClick={vibrarSuave}
              aria-label={`${ROTULOS[chave]} ${aceso ? "com chama" : "sem chama"}${isHoje ? ", hoje" : ""}`}
              className="flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-k-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper"
            >
              <span className={cn("k-caption", isHoje ? "text-k-red-700" : "text-k-ink-subtle")}>
                {ROTULOS[chave]}
              </span>
              <motion.span
                whileTap={reduce ? undefined : { scale: 0.9 }}
                className={cn(
                  "grid h-8 w-8 place-items-center rounded-k-pill",
                  aceso ? "bg-k-red-50" : "bg-k-sunken",
                  isHoje && "ring-2 ring-k-red-600",
                )}
              >
                <KwendiIcon
                  name={aceso ? "chamaAcesa" : "chamaApagada"}
                  className="h-5 w-5"
                />
              </motion.span>
            </button>
          );
        })}
      </div>
    </Card>
  );
};

export default SemanaOfensiva;
