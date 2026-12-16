/**
 * ConquistaModal — detalhe da conquista com progresso e resgate.
 */
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X, Check } from "lucide-react";
import { CATEGORIA_INFO } from "@/data/conquistas";
import DiamanteNegro from "@/components/icons/DiamanteNegro";
import KwendiIcon from "@/components/icons/KwendiIcon";
import BadgeStar from "./BadgeStar";
import type { ConquistaView } from "@/hooks/useMissoes";
import { useEffect } from "react";
import { playAchievement } from "@/lib/streakFx";
import { haptics } from "@/lib/haptics";
import { Button } from "@/components/kwendi/Button";
import { ProgressBar } from "@/components/kwendi/ProgressBar";
import { corIcone } from "@/lib/lojaCor";

interface Props {
  conquista: ConquistaView | null;
  onClose: () => void;
  onResgatar: (id: string) => void;
}

const ConquistaModal = ({ conquista, onClose, onResgatar }: Props) => {
  const reduce = useReducedMotion() ?? false;
  useEffect(() => {
    if (conquista?.desbloqueada && !conquista.resgatada) {
      playAchievement();
      haptics.celebrate();
    }
  }, [conquista?.id, conquista?.desbloqueada, conquista?.resgatada]);
  return (
  <AnimatePresence>
    {conquista && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 grid place-items-center bg-k-scrim/55 px-4"
        onClick={onClose}
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          initial={reduce ? false : { scale: 0.85, y: 30 }}
          animate={{ scale: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { scale: 0.9, opacity: 0 }}
          className="relative w-full max-w-xs rounded-k-lg border-2 border-k-line bg-k-surface p-6 text-center shadow-k-raised"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="absolute right-2 top-2 grid h-12 w-12 place-items-center rounded-k-pill text-k-ink-muted transition-colors hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>

          {(() => {
            const cor = CATEGORIA_INFO[conquista.categoria].cor;
            const pct = Math.min(100, (conquista.progresso / conquista.meta) * 100);
            return (
              <>
                <div
                  className="mx-auto mb-3 grid h-28 w-28 place-items-center"
                  style={{
                    filter: conquista.desbloqueada
                      ? `drop-shadow(0 0 18px hsl(${cor} / 0.5))`
                      : "none",
                  }}
                >
                  <BadgeStar
                    cor={conquista.badge}
                    locked={!conquista.desbloqueada}
                    className="h-full w-full"
                  />
                </div>

                <span
                  className="inline-block rounded-k-pill px-2.5 py-1 k-overline"
                  style={{
                    background: `hsl(${cor} / 0.18)`,
                    color: corIcone(cor),
                  }}
                >
                  {CATEGORIA_INFO[conquista.categoria].label}
                </span>

                <h2 className="k-h2 mt-2 text-k-ink">
                  {conquista.titulo}
                </h2>
                <p className="k-body-sm mt-1 text-k-ink-muted">
                  {conquista.descricao}
                </p>

                <div className="mt-4">
                  <ProgressBar
                    value={pct}
                    tone="green"
                    label={`${conquista.progresso} de ${conquista.meta}`}
                  />
                  <p className="k-caption mt-1.5 text-k-ink-muted">
                    {conquista.progresso} / {conquista.meta}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap justify-center gap-2 k-caption">
                  <span className="inline-flex items-center gap-1 rounded-k-sm bg-k-sunken px-2.5 py-1.5 text-k-ink">
                    <KwendiIcon name="raioxp" className="h-4 w-4" />
                    {conquista.recompensa.xp}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-k-sm bg-k-sunken px-2.5 py-1.5 text-k-ink">
                    <DiamanteNegro className="h-4 w-4" />
                    {conquista.recompensa.diamantes}
                  </span>
                  {conquista.recompensa.bau && (
                    <span className="inline-flex items-center gap-1 rounded-k-sm bg-k-sunken px-2.5 py-1.5 capitalize text-k-ink">
                      <KwendiIcon name="bau" className="h-4 w-4" />
                      {conquista.recompensa.bau}
                    </span>
                  )}
                </div>

                {conquista.desbloqueada && !conquista.resgatada && (
                  <Button variant="green" block className="mt-5" onClick={() => onResgatar(conquista.id)}>
                    Resgatar recompensa
                  </Button>
                )}
                {conquista.resgatada && (
                  <p className="mt-5 inline-flex items-center justify-center gap-1.5 k-body-sm text-k-ink-muted">
                    <Check className="h-4 w-4 text-k-green-700" strokeWidth={3} aria-hidden />
                    Recompensa resgatada
                  </p>
                )}
              </>
            );
          })()}
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
  );
};

export default ConquistaModal;
