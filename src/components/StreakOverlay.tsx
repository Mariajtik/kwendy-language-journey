/**
 * StreakOverlay — modal celebrativo pós-lição.
 * Mostra a chama a acender/subir/manter/apagar com animação e som.
 * Auto-fecha em ~2.4s ou por tap. Tokens Kwendi; respeita reduce-motion.
 */
import { useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import KwendiIcon from "@/components/icons/KwendiIcon";
import FalaPersonagem from "@/components/personagens/FalaPersonagem";
import { Snowflake } from "lucide-react";
import { Button } from "@/components/kwendi/Button";
import { cn } from "@/lib/utils";
import {
  playStreakIgnite,
  playStreakLost,
  playStreakShield,
  playStreakUp,
} from "@/lib/streakFx";
import { haptics } from "@/lib/haptics";

type Modo = "acender" | "incrementar" | "manter-por-chama" | "quebrada" | "ja-hoje";

interface Props {
  aberto: boolean;
  modo: Modo;
  ofensivaNova: number;
  ofensivaAnterior: number;
  onFechar: () => void;
}

const titulos: Record<Modo, string> = {
  acender: "Chama acesa!",
  incrementar: "Sequência aumentou!",
  "manter-por-chama": "Chama congelada usada",
  quebrada: "A sequência quebrou",
  "ja-hoje": "Já feito hoje",
};

const descricoes: Record<Modo, string> = {
  acender: "Voltas amanhã para manter a chama viva.",
  incrementar: "Continua — cada dia conta.",
  "manter-por-chama": "Consumiste uma chama congelada para salvar a sequência.",
  quebrada: "Amanhã começa uma nova sequência.",
  "ja-hoje": "Já validaste a sequência de hoje. Bom trabalho.",
};

/** Dias de chama em que a Kwendi aparece a celebrar. */
const MARCOS = [7, 30];

const StreakOverlay = ({ aberto, modo, ofensivaNova, ofensivaAnterior, onFechar }: Props) => {
  const reduce = useReducedMotion() ?? false;
  const chamaAcesa = modo !== "quebrada";
  const marco = chamaAcesa && MARCOS.includes(ofensivaNova);

  useEffect(() => {
    if (!aberto) return;
    if (modo === "acender") { playStreakIgnite(); haptics.celebrate(); }
    else if (modo === "incrementar") { playStreakUp(); haptics.success(); }
    else if (modo === "manter-por-chama") { playStreakShield(); haptics.tap(); }
    else if (modo === "quebrada") { playStreakLost(); haptics.error(); }
    const t = window.setTimeout(onFechar, marco ? 4200 : 2400);
    return () => window.clearTimeout(t);
  }, [aberto, modo, marco, onFechar]);

  return (
    <AnimatePresence>
      {aberto && (
        <motion.div
          className="fixed inset-0 z-[70] grid place-items-center bg-k-scrim/60 p-4 backdrop-blur-sm"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.18 }}
          onClick={onFechar}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="kwendi-streak-title"
            onClick={(e) => e.stopPropagation()}
            initial={reduce ? false : { scale: 0.9, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: reduce ? 1 : 0.96, opacity: 0 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 22 }}
            className="w-full max-w-sm rounded-k-lg border border-k-line bg-k-surface p-6 text-center shadow-k-overlay"
          >
            <motion.div
              className="relative mx-auto mb-4 h-28 w-28"
              animate={
                reduce
                  ? undefined
                  : modo === "incrementar" || modo === "acender"
                    ? { scale: [0.6, 1.15, 1] }
                    : { scale: [1, 0.9, 1] }
              }
              transition={reduce ? undefined : { duration: 0.9, times: [0, 0.5, 1] }}
            >
              <KwendiIcon
                name={chamaAcesa ? "chamaAcesa" : "chamaApagada"}
                className="h-28 w-28"
              />
              {modo === "manter-por-chama" && (
                <div className="absolute -right-1 -top-1 grid h-10 w-10 place-items-center rounded-k-pill border-4 border-k-surface bg-k-blue-500 text-k-blue-700">
                  <Snowflake className="h-5 w-5" aria-hidden />
                </div>
              )}
            </motion.div>

            <div className="mb-1 flex items-center justify-center gap-2">
              <motion.span
                key={ofensivaNova}
                initial={reduce ? false : { scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: reduce ? 0 : 0.2 }}
                className={cn(
                  "k-display k-num",
                  chamaAcesa ? "text-k-red-700" : "text-k-ink-subtle",
                )}
              >
                {ofensivaNova}
              </motion.span>
              {ofensivaNova !== ofensivaAnterior && (
                <span className="k-body-sm text-k-ink-muted">
                  ({ofensivaAnterior} → {ofensivaNova})
                </span>
              )}
            </div>

            <h2 id="kwendi-streak-title" className="k-h2 text-k-ink">
              {titulos[modo]}
            </h2>
            <p className="k-body-sm mt-1 text-k-ink-muted">{descricoes[modo]}</p>

            {marco && (
              <FalaPersonagem
                personagem="kwendi"
                slotArte="kwendi-confetti"
                corRotulo="text-k-red-700"
                tamanho="sm"
                fala={
                  <>
                    <span className="block font-extrabold text-k-ink">
                      {ofensivaNova} dias seguidos!
                    </span>
                    <span className="mt-0.5 block k-caption text-k-ink-muted">
                      A chama está forte. Kwendi celebra contigo!
                    </span>
                  </>
                }
                className="mt-4 text-left"
              />
            )}

            <Button block className="mt-5" onClick={onFechar}>
              Continuar
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default StreakOverlay;
