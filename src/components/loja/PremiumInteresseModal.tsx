/**
 * PremiumInteresseModal — confirma o registo do lead Premium e mostra
 * a posição do utilizador na fila de interessados.
 * Gradiente laranja antigo com texto escuro (AA ≥ 4.5:1).
 */
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import KwendiIcon from "@/components/icons/KwendiIcon";

const FUNDO =
  "linear-gradient(135deg, hsl(28 92% 50%) 0%, hsl(35 94% 51%) 55%, hsl(45 96% 53%) 100%)";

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
          transition={{ duration: reduce ? 0 : 0.18 }}
          onClick={onFechar}
          className="fixed inset-0 z-50 flex items-center justify-center bg-k-scrim/60 p-4 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="premium-interesse-titulo"
            initial={reduce ? false : { scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { scale: 0.9, y: 20 }}
            transition={
              reduce ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 24 }
            }
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-k-lg border-2 border-k-line p-6 text-center text-k-ink shadow-[0_8px_0_hsl(18_80%_35%)]"
            style={{ background: FUNDO }}
          >
            <button
              type="button"
              onClick={onFechar}
              aria-label="Fechar"
              className="absolute right-2 top-2 grid h-12 w-12 place-items-center rounded-k-pill border-2 border-k-ink/25 bg-k-surface/35 text-k-ink transition-colors hover:bg-k-surface/50 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-surface"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>

            <div className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-k-md border-2 border-k-ink/25 bg-k-surface/35">
              <KwendiIcon name="chamaAcesa" className="h-10 w-10" />
            </div>

            <h3 id="premium-interesse-titulo" className="k-h2 mb-1">
              Ndapandula Calwa!
            </h3>
            <p className="k-body-sm font-bold">És o nº</p>
            <p className="my-1 k-num text-5xl font-extrabold">{posicao}</p>
            <p className="mb-4 k-body-sm font-bold">interessado no Pacote Premium.</p>

            <p className="mb-4 rounded-k-md border-2 border-k-ink/20 bg-k-surface/35 p-3 k-caption font-bold leading-snug">
              Quando atingirmos massa crítica, ativamos o Premium —
              <b> 3 meses por $5</b> — e avisamos-te em primeiro lugar.
            </p>

            <motion.button
              type="button"
              onClick={onFechar}
              whileTap={reduce ? undefined : { scale: 0.98, y: 2 }}
              className="inline-flex min-h-12 w-full select-none items-center justify-center rounded-k-md bg-k-surface px-4 k-body font-extrabold uppercase tracking-wide text-k-ink shadow-[0_4px_0_hsl(var(--k-scrim))] transition-colors duration-kfast hover:bg-k-paper focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-surface active:translate-y-0.5 active:shadow-none"
            >
              Continuar
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PremiumInteresseModal;
