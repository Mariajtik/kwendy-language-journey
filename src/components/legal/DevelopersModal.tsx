/**
 * DevelopersModal — apresenta a equipa por trás da Kwendi.
 */
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X, Users } from "lucide-react";
import { DEVELOPERS } from "@/data/legal";
import { cn } from "@/lib/utils";

type Props = { open: boolean; onClose: () => void };

const focusRing =
  "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper";

const DevelopersModal = ({ open, onClose }: Props) => {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence>
      {open && (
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
            aria-label="Conhece a equipa Kwendi"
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
                <h2 className="k-h3 text-k-ink">
                  Conhece a equipa Kwendi
                </h2>
                <p className="k-caption text-k-ink-muted">
                  As pessoas que fazem esta app acontecer.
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
            <div className="overflow-y-auto px-5 py-4 space-y-3">
              {DEVELOPERS.map((d) => (
                <div
                  key={d.nome}
                  className="rounded-k-lg border-2 border-k-line bg-k-surface p-4 flex gap-3 shadow-[0_3px_0_hsl(var(--k-line))]"
                >
                  <div className="w-12 h-12 rounded-k-pill grid place-items-center flex-shrink-0 border-2 border-k-line bg-k-red-50 text-k-red-700">
                    <Users className="w-6 h-6" aria-hidden />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-extrabold text-k-ink leading-tight">
                      {d.nome}
                    </p>
                    <p className="k-overline text-k-red-700 mt-0.5">
                      {d.papel}
                    </p>
                    <p className="k-body-sm text-k-ink-muted mt-1.5 leading-snug">
                      {d.bio}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DevelopersModal;
