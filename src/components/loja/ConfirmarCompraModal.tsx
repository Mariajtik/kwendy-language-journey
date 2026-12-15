/**
 * ConfirmarCompraModal — bottom sheet com saldo antes/depois.
 */
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import DiamanteNegro from "@/components/icons/DiamanteNegro";
import { Button } from "@/components/kwendi/Button";
import type { ItemLoja } from "@/data/loja";

interface Props {
  item: ItemLoja | null;
  saldoAtual: number;
  onConfirmar: () => void;
  onCancelar: () => void;
}

const ConfirmarCompraModal = ({ item, saldoAtual, onConfirmar, onCancelar }: Props) => {
  const reduce = useReducedMotion() ?? false;
  return (
  <AnimatePresence>
    {item && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end justify-center bg-k-scrim/50 sm:items-center sm:p-4"
        onClick={onCancelar}
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          initial={reduce ? false : { y: 60 }}
          animate={{ y: 0 }}
          exit={reduce ? { opacity: 0 } : { y: 80 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-t-k-lg border border-k-line bg-k-surface p-6 shadow-k-overlay sm:rounded-k-lg"
        >
          <div className="mb-4 flex items-center gap-3">
            <div
              className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-k-md"
              style={{ background: `hsl(${item.cor} / 0.15)` }}
            >
              {item.imagem ? (
                <img src={item.imagem} alt="" className="h-12 w-12 object-contain" />
              ) : (
                <span className="text-3xl" aria-hidden>{item.emoji}</span>
              )}
            </div>
            <div className="flex-1">
              <h3 className="k-h3 text-k-ink">{item.nome}</h3>
              <p className="k-caption text-k-ink-muted">{item.descricao}</p>
            </div>
          </div>

          <div className="mb-4 space-y-1.5 rounded-k-md bg-k-sunken p-3 k-body-sm">
            <div className="flex justify-between">
              <span className="text-k-ink-muted">Saldo atual</span>
              <span className="flex items-center gap-1 text-k-ink">
                <DiamanteNegro className="h-4 w-4" aria-hidden /> {saldoAtual.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-k-ink-muted">Custo</span>
              <span className="text-k-red-700">- {item.preco.toLocaleString()}</span>
            </div>
            <div className="mt-1 flex justify-between border-t border-k-line pt-1.5">
              <span className="text-k-ink-muted">Depois</span>
              <span className="flex items-center gap-1 font-extrabold text-k-ink">
                <DiamanteNegro className="h-4 w-4" aria-hidden /> {(saldoAtual - item.preco).toLocaleString()}
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={onCancelar}>
              Cancelar
            </Button>
            <Button variant="primary" className="flex-1" onClick={onConfirmar}>
              Comprar
            </Button>
          </div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
  );
};

export default ConfirmarCompraModal;
