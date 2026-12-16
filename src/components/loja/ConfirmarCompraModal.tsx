/**
 * ConfirmarCompraModal — bottom sheet com saldo antes/depois.
 * Botão de compra na cor do item, com texto AA.
 */
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import DiamanteNegro from "@/components/icons/DiamanteNegro";
import { Button } from "@/components/kwendi/Button";
import { botaoPorContraste } from "@/lib/lojaCor";
import type { ItemLoja } from "@/data/loja";

interface Props {
  item: ItemLoja | null;
  saldoAtual: number;
  onConfirmar: () => void;
  onCancelar: () => void;
}

const ConfirmarCompraModal = ({ item, saldoAtual, onConfirmar, onCancelar }: Props) => {
  const reduce = useReducedMotion() ?? false;
  const botao = item ? botaoPorContraste(item.cor) : null;

  return (
    <AnimatePresence>
      {item && botao && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.18 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-k-scrim/60 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={onCancelar}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirmar-compra-titulo"
            initial={reduce ? false : { y: 60 }}
            animate={{ y: 0 }}
            exit={reduce ? { opacity: 0 } : { y: 80 }}
            transition={
              reduce ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 28 }
            }
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-k-lg border-2 border-k-line bg-k-surface p-6 shadow-k-overlay sm:rounded-k-lg"
          >
            <div className="mb-4 flex items-center gap-3">
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-k-md border-2 border-k-line"
                style={{
                  background: `linear-gradient(135deg, hsl(${item.cor} / 0.2), hsl(${item.cor} / 0.06))`,
                }}
              >
                {item.imagem ? (
                  <img src={item.imagem} alt="" className="h-12 w-12 object-contain" />
                ) : (
                  <span className="text-3xl" aria-hidden>
                    {item.emoji}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h3 id="confirmar-compra-titulo" className="k-h3 text-k-ink">
                  {item.nome}
                </h3>
                <p className="k-caption text-k-ink-muted">{item.descricao}</p>
              </div>
            </div>

            <div className="mb-4 space-y-1.5 rounded-k-md border-2 border-k-line bg-k-sunken p-3 k-body-sm">
              <div className="flex justify-between gap-2">
                <span className="text-k-ink-muted">Saldo atual</span>
                <span className="flex items-center gap-1 font-extrabold text-k-ink">
                  <DiamanteNegro className="h-4 w-4" aria-hidden />{" "}
                  {saldoAtual.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-k-ink-muted">Custo</span>
                <span className="flex items-center gap-1 font-extrabold text-k-red-700">
                  <DiamanteNegro className="h-4 w-4" aria-hidden /> -{" "}
                  {item.preco.toLocaleString()}
                </span>
              </div>
              <div className="mt-1 flex justify-between gap-2 border-t border-k-line-strong pt-1.5">
                <span className="text-k-ink-muted">Depois</span>
                <span className="flex items-center gap-1 font-extrabold text-k-ink">
                  <DiamanteNegro className="h-4 w-4" aria-hidden />{" "}
                  {(saldoAtual - item.preco).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={onCancelar}>
                Cancelar
              </Button>
              <motion.button
                type="button"
                onClick={onConfirmar}
                whileTap={reduce ? undefined : { scale: 0.98, y: 2 }}
                className="inline-flex min-h-12 flex-1 select-none items-center justify-center gap-2 rounded-k-md px-5 k-body font-extrabold uppercase tracking-wide transition-[box-shadow] duration-kfast focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-surface active:translate-y-0.5 active:shadow-none motion-reduce:active:translate-y-0"
                style={botao}
              >
                Comprar
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmarCompraModal;
