/**
 * RecompensaModal — modal de comemoração ao resgatar missão/conquista.
 */
import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import confetti from "canvas-confetti";
import DiamanteNegro from "@/components/icons/DiamanteNegro";
import KwendiIcon from "@/components/icons/KwendiIcon";
import { Button } from "@/components/kwendi/Button";
import trofeu from "@/assets/missoes/trofeu.png";
import type { Recompensa } from "@/data/missoes";
import { playAchievement } from "@/lib/streakFx";

interface Props {
  recompensa: Recompensa | null;
  titulo?: string;
  onClose: () => void;
}

/* Confetti colours match the Kwendi palette tokens. */
const CONFETTI_CORES = ["#FF4D4D", "#FBBD12", "#86D05D", "#78D0FF"];

const RecompensaModal = ({ recompensa, titulo = "Missão concluída!", onClose }: Props) => {
  const reduce = useReducedMotion() ?? false;
  useEffect(() => {
    if (!recompensa) return;
    playAchievement();
    if (reduce) return;
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 },
      colors: CONFETTI_CORES,
    });
  }, [recompensa, reduce]);

  return (
    <AnimatePresence>
      {recompensa && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 grid place-items-center bg-k-scrim/50 px-4"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={reduce ? false : { scale: 0.7, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { scale: 0.8, opacity: 0 }}
            transition={reduce ? { duration: 0 } : { type: "spring", damping: 18 }}
            className="w-full max-w-xs rounded-k-lg border-2 border-k-yellow-500 bg-k-surface p-6 text-center shadow-k-overlay"
            onClick={(e) => e.stopPropagation()}
          >
            <motion.div
              animate={reduce ? undefined : { rotate: [0, -10, 10, -8, 8, 0] }}
              transition={reduce ? undefined : { duration: 0.8 }}
              className="mx-auto mb-3 grid h-20 w-20 place-items-center rounded-k-pill border-2 border-k-yellow-500 bg-k-yellow-50 text-k-yellow-700 shadow-[0_4px_0_hsl(var(--k-yellow-500))]"
              aria-hidden
            >
              <img src={trofeu} alt="" aria-hidden className="h-12 w-12 object-contain" />
            </motion.div>
            <h2 className="k-h2 text-k-ink">{titulo}</h2>
            <p className="k-body-sm mt-1 text-k-ink-muted">Você recebeu:</p>

            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <div className="flex items-center gap-1.5 rounded-k-md bg-k-sunken px-3 py-2 k-body-sm text-k-ink">
                <KwendiIcon name="raioxp" className="h-5 w-5" />
                <span>+{recompensa.xp} XP</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-k-md bg-k-sunken px-3 py-2 k-body-sm text-k-ink">
                <DiamanteNegro className="h-5 w-5" />
                <span>+{recompensa.diamantes}</span>
              </div>
              {recompensa.bau && (
                <div className="flex items-center gap-1.5 rounded-k-md bg-k-sunken px-3 py-2 k-body-sm capitalize text-k-ink">
                  <KwendiIcon name="bau" className="h-5 w-5" />
                  <span>Baú {recompensa.bau}</span>
                </div>
              )}
            </div>

            <Button variant="primary" block className="mt-5" onClick={onClose}>
              Continuar
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default RecompensaModal;
