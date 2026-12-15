/**
 * PremiumInteresseModal — confirma o registo do lead Premium e mostra
 * a posição do utilizador na fila de interessados.
 */
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X, Flame } from "lucide-react";

interface Props {
  posicao: number | null;
  onFechar: () => void;
}

const PremiumInteresseModal = ({ posicao, onFechar }: Props) => {
  const reduce = useReducedMotion() ?? false;
  return (
  <AnimatePresence>
    {posicao !== null && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onFechar}
        className="fixed inset-0 z-50 flex items-center justify-center bg-k-scrim/60 p-4"
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          initial={reduce ? false : { scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { scale: 0.9, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-sm rounded-k-lg bg-k-brown-700 p-6 text-center text-k-surface shadow-k-overlay"
        >
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar"
            className="absolute right-2 top-2 grid h-12 w-12 place-items-center rounded-k-pill bg-k-surface/20 text-k-surface transition-colors hover:bg-k-surface/30 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-surface"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>

          <div className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-k-md bg-k-orange-500/25 text-k-orange-500">
            <Flame className="h-9 w-9" aria-hidden />
          </div>

          <h3 className="k-h2 mb-1">Ndapandula Calwa!</h3>
          <p className="k-body-sm text-k-surface/95">
            És o nº
          </p>
          <p className="my-1 k-num text-5xl">
            {posicao}
          </p>
          <p className="mb-4 k-body-sm text-k-surface/95">
            interessado no Pacote Premium.
          </p>

          <p className="mb-4 rounded-k-md bg-k-surface/15 p-3 k-caption leading-snug">
            Quando atingirmos massa crítica, ativamos o Premium —
            <b> 3 meses por $5</b> — e avisamos-te em primeiro lugar.
          </p>

          <button
            type="button"
            onClick={onFechar}
            className="min-h-12 w-full rounded-k-md bg-k-surface px-4 py-3 k-body font-extrabold uppercase tracking-wide text-k-ink shadow-k-rest transition-colors duration-kfast hover:bg-k-paper focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-surface"
          >
            Continuar
          </button>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
  );
};

export default PremiumInteresseModal;
