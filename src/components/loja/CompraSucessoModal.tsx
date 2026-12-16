/**
 * CompraSucessoModal — confirmação visual de compra.
 */
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useEffect } from "react";
import { Sparkles } from "lucide-react";
import { botaoPorContraste } from "@/lib/lojaCor";
import type { ItemLoja } from "@/data/loja";
import { playAchievement } from "@/lib/streakFx";

interface Props {
  item: ItemLoja | null;
  onFechar: () => void;
}

const CompraSucessoModal = ({ item, onFechar }: Props) => {
  const reduce = useReducedMotion() ?? false;
  const botao = item ? botaoPorContraste(item.cor) : null;

  useEffect(() => {
    if (item) playAchievement();
  }, [item?.id ?? null]);

  return (
    <AnimatePresence>
      {item && botao && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-k-scrim/60 p-4 backdrop-blur-sm"
          onClick={onFechar}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="compra-sucesso-titulo"
            initial={reduce ? false : { scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { scale: 0.8, opacity: 0 }}
            transition={
              reduce ? { duration: 0 } : { type: "spring", stiffness: 280, damping: 18 }
            }
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-k-lg border-2 border-k-line bg-k-surface p-6 text-center shadow-k-overlay"
          >
            <motion.div
              animate={reduce ? undefined : { y: [0, -8, 0] }}
              transition={reduce ? undefined : { repeat: Infinity, duration: 1.6 }}
              className="mx-auto mb-4 flex h-24 w-24 items-center justify-center overflow-hidden rounded-k-lg border-2 border-k-line"
              style={{
                background: `linear-gradient(135deg, hsl(${item.cor} / 0.2), hsl(${item.cor} / 0.06))`,
              }}
            >
              {item.imagem ? (
                <img src={item.imagem} alt="" className="h-20 w-20 object-contain" />
              ) : (
                <span className="text-6xl" aria-hidden>
                  {item.emoji}
                </span>
              )}
            </motion.div>
            <div className="mb-1 flex items-center justify-center gap-1.5 k-caption font-extrabold text-k-red-700">
              <Sparkles className="h-4 w-4" aria-hidden /> Compra concluída
            </div>
            <h3 id="compra-sucesso-titulo" className="k-h2 text-k-ink">
              {item.nome}
            </h3>
            <p className="k-body-sm mt-1 text-k-ink-muted">Já está no teu inventário.</p>
            <motion.button
              type="button"
              onClick={onFechar}
              whileTap={reduce ? undefined : { scale: 0.98, y: 2 }}
              className="mt-5 inline-flex min-h-12 w-full select-none items-center justify-center rounded-k-md px-5 k-body font-extrabold uppercase tracking-wide transition-[box-shadow] duration-kfast focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-surface active:translate-y-0.5 active:shadow-none motion-reduce:active:translate-y-0"
              style={botao}
            >
              Continuar
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CompraSucessoModal;
