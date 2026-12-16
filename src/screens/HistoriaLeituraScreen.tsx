/**
 * HistoriaLeituraScreen.tsx — leitura paginada, capítulo a capítulo.
 */
import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, X, Languages } from "lucide-react";
import { getHistoria } from "@/data/historias";

const HistoriaLeituraScreen = () => {
  const { id = "" } = useParams();
  const nav = useNavigate();
  const reduce = useReducedMotion() ?? false;
  const h = getHistoria(id);
  const [idx, setIdx] = useState(0);
  const [dir, setDir] = useState(1);
  const [showVocab, setShowVocab] = useState(false);

  if (!h || h.capitulos.length === 0) {
    return (
      <div className="app-shell app-shell--reading p-8">
        <p>História indisponível.</p>
        <button onClick={() => nav("/historias")} className="underline mt-4">Voltar</button>
      </div>
    );
  }

  const cap = h.capitulos[idx];
  const total = h.capitulos.length;
  const progress = ((idx + 1) / total) * 100;

  const next = () => {
    if (idx < total - 1) {
      setDir(1);
      setIdx(idx + 1);
    } else nav(`/historias/${h.id}/fim`);
  };
  const prev = () => {
    if (idx > 0) {
      setDir(-1);
      setIdx(idx - 1);
    }
  };

  const pageVariants = {
    enter: (d: number) =>
      reduce
        ? { opacity: 0 }
        : { opacity: 0, x: d * 56, rotateY: d * -10, scale: 0.98 },
    center: { opacity: 1, x: 0, rotateY: 0, scale: 1 },
    exit: (d: number) =>
      reduce
        ? { opacity: 0 }
        : { opacity: 0, x: d * -56, rotateY: d * 10, scale: 0.98 },
  };

  return (
    <motion.div
      className="app-shell app-shell--reading relative bg-background flex flex-col"
      style={{ minHeight: "100dvh" }}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      {/* Top bar */}
      <div className="px-4 pt-4 flex items-center gap-3">
        <motion.button
          type="button"
          onClick={() => nav(`/historias/${h.id}`)}
          whileTap={reduce ? undefined : { scale: 0.88 }}
          className="w-9 h-9 rounded-full bg-muted flex items-center justify-center"
          aria-label="Sair"
        >
          <X className="w-5 h-5" />
        </motion.button>
        <div className="flex-1 h-3 rounded-full bg-muted overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: `hsl(${h.cor})` }}
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={
              reduce
                ? { duration: 0 }
                : { type: "spring", stiffness: 120, damping: 20 }
            }
          />
        </div>
        {cap.vocabulario && cap.vocabulario.length > 0 && (
          <motion.button
            type="button"
            onClick={() => setShowVocab((v) => !v)}
            whileTap={reduce ? undefined : { scale: 0.88, rotate: -8 }}
            className="w-9 h-9 rounded-full flex items-center justify-center text-white"
            style={{ background: `hsl(${h.cor})` }}
            aria-label="Vocabulário"
          >
            <Languages className="w-5 h-5" />
          </motion.button>
        )}
      </div>

      <div
        className="mx-auto w-full max-w-3xl px-6 pt-6 pb-32 flex-1"
        style={{ perspective: 1200 }}
      >
        <motion.p
          key={`cap-${cap.id}`}
          initial={reduce ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduce ? { duration: 0 } : { duration: 0.2 }}
          className="text-xs font-bold uppercase tracking-wider"
          style={{ color: `hsl(${h.cor})` }}
        >
          Capítulo {idx + 1} de {total}
        </motion.p>
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={cap.id}
            custom={dir}
            variants={pageVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={
              reduce
                ? { duration: 0 }
                : { type: "spring", stiffness: 280, damping: 30 }
            }
            style={{ transformStyle: "preserve-3d" }}
          >
            <h2 className="text-2xl font-extrabold text-foreground mt-1 mb-5 leading-tight">
              {cap.titulo}
            </h2>
            <div className="space-y-4">
              {cap.paragrafos.map((p, i) => (
                <motion.p
                  key={i}
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { duration: 0.3, delay: 0.08 + i * 0.06 }
                  }
                  className="text-base leading-relaxed text-foreground/90"
                >
                  {p}
                </motion.p>
              ))}
            </div>

            {showVocab && cap.vocabulario && (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 300, damping: 24 }
                }
                className="mt-6 p-4 rounded-2xl border border-border bg-card"
              >
                <p className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: `hsl(${h.cor})` }}>
                  Palavras em Umbundu
                </p>
                <ul className="divide-y divide-border">
                  {cap.vocabulario.map((v, i) => (
                    <motion.li
                      key={v.umbundu}
                      initial={reduce ? false : { opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={
                        reduce ? { duration: 0 } : { duration: 0.22, delay: i * 0.04 }
                      }
                      className="py-2 flex items-baseline justify-between gap-3"
                    >
                      <span className="font-extrabold text-foreground">{v.umbundu}</span>
                      <span className="text-sm text-muted-foreground text-right">{v.pt}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom navigation */}
      <div className="story-reader-footer fixed bottom-0 left-0 right-0 mx-auto flex gap-3 border-t border-border bg-background/95 p-4 backdrop-blur">
        <motion.button
          type="button"
          onClick={prev}
          disabled={idx === 0}
          whileTap={reduce || idx === 0 ? undefined : { scale: 0.95 }}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl font-bold bg-muted text-foreground disabled:opacity-40"
        >
          <ArrowLeft className="w-4 h-4" /> Anterior
        </motion.button>
        <motion.button
          type="button"
          onClick={next}
          whileHover={
            reduce ? undefined : { y: -2, boxShadow: `0 6px 0 hsl(${h.corEscura})` }
          }
          whileTap={
            reduce ? undefined : { y: 4, boxShadow: `0 0 0 hsl(${h.corEscura})` }
          }
          className="flex-[1.6] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl font-extrabold text-white"
          style={{ background: `hsl(${h.cor})`, boxShadow: `0 4px 0 hsl(${h.corEscura})` }}
        >
          {idx === total - 1 ? "Concluir" : "Próximo"} <ArrowRight className="w-4 h-4" />
        </motion.button>
      </div>
    </motion.div>
  );
};

export default HistoriaLeituraScreen;
