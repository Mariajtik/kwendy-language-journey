/**
 * BauModal — animação de abertura de baú e listagem de drops.
 */
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import confetti from "canvas-confetti";
import { BAUS, rotuloDrop, type DropItem } from "@/data/recompensas";
import type { Raridade } from "@/data/missoes";
import { Puzzle } from "lucide-react";
import DiamanteNegro from "@/components/icons/DiamanteNegro";
import KwendiIcon from "@/components/icons/KwendiIcon";
import { Button } from "@/components/kwendi/Button";
import { playAchievement } from "@/lib/streakFx";

/* Confetti colours match the Kwendi palette tokens. */
const CONFETTI_CORES = ["#FBBD12", "#FFA767", "#FF4D4D"];

const IconeDrop = ({ d }: { d: DropItem }) => {
  switch (d.tipo) {
    case "diamantes":
      return <DiamanteNegro className="h-5 w-5" />;
    case "xp":
      return <KwendiIcon name="raioxp" className="h-5 w-5" />;
    case "fragmento":
      return <Puzzle className="h-5 w-5 text-k-purple-500" />;
  }
};

interface Props {
  raridade: Raridade | null;
  drops: DropItem[] | null;
  onClose: () => void;
}

const BauModal = ({ raridade, drops, onClose }: Props) => {
  const reduce = useReducedMotion() ?? false;
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    if (!raridade) {
      setAberto(false);
      return;
    }
    const t = setTimeout(() => {
      setAberto(true);
      playAchievement();
      if (reduce) return;
      confetti({
        particleCount: 160,
        spread: 100,
        origin: { y: 0.55 },
        colors: CONFETTI_CORES,
      });
    }, 1100);
    return () => clearTimeout(t);
  }, [raridade, reduce]);

  if (!raridade) return null;
  const config = BAUS[raridade];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 grid place-items-center bg-k-scrim/60 px-4"
        onClick={aberto ? onClose : undefined}
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          initial={reduce ? false : { scale: 0.7, y: 30 }}
          animate={{ scale: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { scale: 0.8, opacity: 0 }}
          className="w-full max-w-xs rounded-k-lg border-2 bg-k-surface p-6 text-center shadow-k-overlay"
          style={{ borderColor: `hsl(${config.cor})` }}
          onClick={(e) => e.stopPropagation()}
        >
          <h2 className="k-h3 text-k-ink">{config.label}</h2>

          <div className="my-6 grid place-items-center">
            <motion.div
              animate={
                aberto
                  ? (reduce ? { scale: 1, rotate: 0 } : { scale: [1, 1.15, 1], rotate: 0 })
                  : (reduce ? { rotate: 0 } : { rotate: [0, -8, 8, -8, 8, 0] })
              }
              transition={
                aberto
                  ? { duration: reduce ? 0 : 0.5 }
                  : reduce
                    ? { duration: 0 }
                    : { duration: 0.6, repeat: Infinity }
              }
              className="grid h-32 w-32 place-items-center"
              style={{ filter: `drop-shadow(0 6px 10px hsl(${config.cor} / 0.45))` }}
            >
              <img
                src={aberto ? config.imagemAberta : config.imagemFechada}
                alt={config.label}
                className="h-full w-full object-contain"
              />
            </motion.div>
          </div>

          {!aberto && (
            <p className="k-body-sm text-k-ink-muted">A abrir…</p>
          )}

          {aberto && drops && (
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-2"
            >
              <p className="k-body-sm mb-2 text-k-ink-muted">Você recebeu:</p>
              {drops.map((d, i) => (
                <motion.div
                  key={i}
                  initial={reduce ? false : { x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: reduce ? 0 : i * 0.1 }}
                  className="flex items-center gap-2 rounded-k-md bg-k-sunken px-3 py-2.5"
                >
                  <IconeDrop d={d} />
                  <span className="k-body-sm text-k-ink">
                    {rotuloDrop(d)}
                  </span>
                </motion.div>
              ))}
              <Button variant="primary" block className="mt-4" onClick={onClose}>
                Ótimo!
              </Button>
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default BauModal;
