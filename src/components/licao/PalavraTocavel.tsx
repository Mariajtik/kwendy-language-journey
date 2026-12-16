/**
 * PalavraTocavel — envolve palavras/expressões em Umbundu dentro dos textos
 * de uma lição. Ao tocar mostra um popover com tradução + botão de ouvir.
 */
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Volume2 } from "lucide-react";
import { encontrarNoVocab, type EntradaVocab } from "@/data/licoes/vocabulario";
import { falarKwendi } from "@/lib/kwendiVoice";

function falar(texto: string) {
  void falarKwendi(texto, { contexto: "vocab" });
}

interface Props {
  umbundu: string;
  texto?: string;
  ptFallback?: string;
  className?: string;
}

const PalavraTocavel = ({ umbundu, texto, ptFallback, className = "" }: Props) => {
  const [aberto, setAberto] = useState(false);
  const reduce = useReducedMotion() ?? false;
  const entrada: EntradaVocab | null =
    encontrarNoVocab(umbundu) ??
    (ptFallback ? { umbundu, pt: ptFallback } : null);

  return (
    <span className="relative inline-block">
      <motion.button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setAberto((v) => !v);
        }}
        whileTap={reduce ? undefined : { scale: 0.94, y: 1 }}
        className={`rounded-k-sm font-extrabold underline decoration-dotted underline-offset-4 decoration-k-red-600 transition-colors hover:decoration-k-red-700 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper motion-reduce:transition-none ${className}`}
        style={{ color: "inherit" }}
      >
        {texto ?? umbundu}
      </motion.button>

      <AnimatePresence>
        {aberto && (
          <>
            <button
              type="button"
              aria-label="Fechar"
              onClick={() => setAberto(false)}
              className="fixed inset-0 z-40 cursor-default"
              style={{ background: "transparent" }}
            />
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }}
              transition={{ duration: reduce ? 0 : 0.15 }}
              className="absolute left-1/2 top-[calc(100%+6px)] z-50 w-64 -translate-x-1/2 rounded-k-lg border border-k-line bg-k-surface p-3 text-left shadow-k-overlay"
            >
              <p className="text-base font-extrabold leading-tight text-k-ink">
                {entrada?.umbundu ?? umbundu}
              </p>
              <p className="mt-0.5 text-sm text-k-ink-muted">
                {entrada?.pt ?? "Palavra em Umbundu"}
              </p>
              {entrada?.exemplo && (
                <p className="mt-1 text-xs italic text-k-ink-muted">
                  {entrada.exemplo}
                </p>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  falar(entrada?.umbundu ?? umbundu);
                }}
                className="mt-1 inline-flex min-h-12 items-center gap-1.5 rounded-k-sm px-1 text-xs font-extrabold text-k-blue-700 hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper"
              >
                <Volume2 className="h-3.5 w-3.5" aria-hidden /> Ouvir pronúncia
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </span>
  );
};

export default PalavraTocavel;
