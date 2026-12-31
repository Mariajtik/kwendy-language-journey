/**
 * LegalModal — apresenta um LegalDoc (Termos ou Privacidade) num bottom-sheet
 * com scroll. Sem dependências externas de UI.
 */
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, X } from "lucide-react";
import type { LegalDoc } from "@/data/legal";
import { cn } from "@/lib/utils";

type Props = { open: boolean; onClose: () => void; doc: LegalDoc | null };

const focusRing =
  "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper";

const LegalModal = ({ open, onClose, doc }: Props) => {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence>
      {open && doc && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-k-scrim/60"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={reduced ? { duration: 0 } : undefined}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={doc.titulo}
            className="w-full max-w-md bg-k-paper rounded-t-k-lg border-t-2 border-x-2 border-k-line shadow-k-overlay overflow-hidden flex flex-col"
            style={{ maxHeight: "85vh" }}
            initial={reduced ? false : { y: "100%" }}
            animate={{ y: 0 }}
            exit={reduced ? { opacity: 0 } : { y: "100%" }}
            transition={reduced ? { duration: 0 } : { type: "spring", damping: 30, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3 border-b-2 border-k-line">
              <div className="min-w-0">
                <h2 className="k-h3 text-k-ink">{doc.titulo}</h2>
                <p className="k-caption text-k-ink-muted">
                  Versão {doc.versao} · {doc.atualizado}
                </p>
              </div>
              <button
                onClick={onClose}
                aria-label="Fechar"
                className={cn(
                  "w-12 h-12 -mr-2 grid place-items-center flex-shrink-0 rounded-k-pill text-k-ink-muted hover:bg-k-sunken hover:text-k-ink",
                  focusRing,
                )}
              >
                <X className="w-5 h-5" strokeWidth={2.5} aria-hidden />
              </button>
            </div>
            <div className="overflow-y-auto px-5 py-4 space-y-4">
              <p className="k-body-sm text-k-ink leading-relaxed">{doc.intro}</p>
              <div className="rounded-k-md border-2 border-k-line bg-k-yellow-50 p-3 shadow-k-rest">
                <p className="k-overline text-k-brown-700">Em resumo</p>
                <ul className="mt-2 space-y-1.5">
                  {doc.resumo.map((linha) => (
                    <li key={linha} className="flex gap-2 k-body-sm text-k-yellow-800">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-k-green-700" strokeWidth={3} aria-hidden />
                      <span>{linha}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {doc.seccoes.map((s) => (
                <section key={s.titulo}>
                  <h3 className="font-extrabold text-k-ink mb-1.5">{s.titulo}</h3>
                  {s.paragrafos.map((p, i) => (
                    <p
                      key={i}
                      className="k-body-sm text-k-ink-muted leading-relaxed mb-2"
                    >
                      {p}
                    </p>
                  ))}
                  {s.itens && (
                    <ul className="mb-2 list-disc space-y-1 pl-5">
                      {s.itens.map((item) => (
                        <li key={item} className="k-body-sm text-k-ink-muted leading-relaxed">
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
              <div className="h-4" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LegalModal;
