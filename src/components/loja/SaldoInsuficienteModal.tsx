import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import DiamanteNegro from "@/components/icons/DiamanteNegro";
import { Button } from "@/components/kwendi/Button";

interface Props {
  faltam: number;
  aberto: boolean;
  onFechar: () => void;
}

const SaldoInsuficienteModal = ({ faltam, aberto, onFechar }: Props) => {
  const nav = useNavigate();
  const reduce = useReducedMotion() ?? false;
  return (
    <AnimatePresence>
      {aberto && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-k-scrim/50 p-4"
          onClick={onFechar}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={reduce ? false : { scale: 0.85 }}
            animate={{ scale: 1 }}
            exit={reduce ? { opacity: 0 } : { scale: 0.85 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-k-lg border border-k-line bg-k-surface p-6 text-center shadow-k-overlay"
          >
            <div className="mb-2 text-5xl" aria-hidden>😅</div>
            <h3 className="k-h3 text-k-ink">
              Diamantes insuficientes
            </h3>
            <p className="k-body-sm mt-1 flex items-center justify-center gap-1 text-k-ink-muted">
              Faltam <DiamanteNegro className="h-4 w-4" aria-hidden />
              <span className="k-num text-k-ink">{faltam.toLocaleString()}</span>
            </p>
            <div className="mt-5 flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={onFechar}>
                Voltar
              </Button>
              <Button
                variant="primary"
                className="flex-1"
                onClick={() => {
                  onFechar();
                  nav("/missoes");
                }}
              >
                Ganhar mais
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SaldoInsuficienteModal;
