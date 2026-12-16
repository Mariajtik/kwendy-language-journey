/**
 * HistoriaLeituraScreen.tsx — leitura paginada, capítulo a capítulo.
 * Tokens Kwendi, ícones reais e alvos de 48 dp.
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
      <div className="app-shell app-shell--reading k-paper-grain p-8">
        <p className="k-body text-k-ink">História indisponível.</p>
        <button
          onClick={() => nav("/historias")}
          className="mt-4 inline-flex min-h-12 items-center k-body-sm font-extrabold text-k-blue-700 underline underline-offset-2 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
        >
          Voltar
        </button>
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
      className="app-shell app-shell--reading k-paper-grain relative flex flex-col"
      style={{ minHeight: "100dvh" }}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 pt-4">
        <motion.button
          type="button"
          onClick={() => nav(`/historias/${h.id}`)}
          whileTap={reduce ? undefined : { scale: 0.92 }}
          className="grid h-12 w-12 shrink-0 place-items-center rounded-k-pill border-2 border-k-line bg-k-surface text-k-ink shadow-[0_3px_0_hsl(var(--k-line))] transition-colors hover:bg-k-paper focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper"
          aria-label="Sair"
        >
          <X className="h-5 w-5" strokeWidth={2.5} aria-hidden />
        </motion.button>
        <div className="h-4 flex-1 overflow-hidden rounded-k-pill border-2 border-k-line bg-k-sunken">
          <motion.div
            className="h-full rounded-k-pill"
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
            whileTap={reduce ? undefined : { scale: 0.92 }}
            aria-pressed={showVocab}
            className={`grid h-12 w-12 shrink-0 place-items-center rounded-k-pill border-2 shadow-[0_3px_0_hsl(var(--k-line))] transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper ${
              showVocab
                ? "border-k-yellow-700 bg-k-yellow-500 text-k-yellow-800"
                : "border-k-line bg-k-surface text-k-yellow-700 hover:bg-k-paper"
            }`}
            aria-label="Vocabulário"
          >
            <Languages className="h-5 w-5" strokeWidth={2.5} aria-hidden />
          </motion.button>
        )}
      </div>

      <div
        className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 pb-32 pt-6"
        style={{ perspective: 1200 }}
      >
        <motion.p
          key={`cap-${cap.id}`}
          initial={reduce ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduce ? { duration: 0 } : { duration: 0.2 }}
          className="k-overline text-k-brown-700"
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
            <h2 className="mb-5 mt-1 text-2xl font-extrabold leading-tight text-k-ink">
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
                  className="text-base leading-relaxed text-k-ink"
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
                className="mt-6 rounded-k-lg border-2 border-k-line bg-k-surface p-4 shadow-[0_3px_0_hsl(var(--k-line))]"
              >
                <p className="k-overline mb-3 text-k-brown-700">
                  Palavras em Umbundu
                </p>
                <ul className="divide-y-2 divide-k-line">
                  {cap.vocabulario.map((v, i) => (
                    <motion.li
                      key={v.umbundu}
                      initial={reduce ? false : { opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={
                        reduce ? { duration: 0 } : { duration: 0.22, delay: i * 0.04 }
                      }
                      className="flex items-baseline justify-between gap-3 py-2"
                    >
                      <span className="font-extrabold text-k-ink">{v.umbundu}</span>
                      <span className="k-body-sm text-right text-k-ink-muted">{v.pt}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom navigation */}
      <div className="story-reader-footer fixed bottom-0 left-0 right-0 mx-auto flex gap-3 border-t-2 border-k-line bg-k-paper/95 p-4 backdrop-blur">
        <motion.button
          type="button"
          onClick={prev}
          disabled={idx === 0}
          whileTap={reduce || idx === 0 ? undefined : { scale: 0.97 }}
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-k-md border-2 border-k-line bg-k-surface px-4 py-3 font-extrabold text-k-ink shadow-[0_4px_0_hsl(var(--k-line))] transition-[transform,box-shadow] duration-kfast active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 disabled:opacity-40 disabled:shadow-none motion-reduce:transition-none"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2.5} aria-hidden /> Anterior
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
          className="inline-flex min-h-12 flex-[1.6] items-center justify-center gap-2 rounded-k-md px-4 py-3 font-extrabold text-k-surface focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper motion-reduce:transition-none"
          style={{ background: `hsl(${h.cor})`, boxShadow: `0 4px 0 hsl(${h.corEscura})` }}
        >
          {idx === total - 1 ? "Concluir" : "Próximo"} <ArrowRight className="h-4 w-4" strokeWidth={2.5} aria-hidden />
        </motion.button>
      </div>
    </motion.div>
  );
};

export default HistoriaLeituraScreen;
