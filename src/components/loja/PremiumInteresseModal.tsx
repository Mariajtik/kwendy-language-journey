/**
 * PremiumInteresseModal — confirma a entrada na lista VIP do Kwendi Ouro.
 * Superfície plana com tokens semânticos e um só acento (amarelo).
 */
import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import KwendiIcon from "@/components/icons/KwendiIcon";
import { Button } from "@/components/kwendi/Button";

interface Props {
  aberto: boolean;
  total: number;
  onFechar: () => void;
}

const PremiumInteresseModal = ({ aberto, total, onFechar }: Props) => {
  const reduce = useReducedMotion() ?? false;

  useEffect(() => {
    if (!aberto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onFechar();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [aberto, onFechar]);

  return (
    <AnimatePresence>
      {aberto && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.18 }}
          onClick={onFechar}
          className="fixed inset-0 z-50 flex items-center justify-center bg-k-scrim/60 p-4 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="premium-interesse-titulo"
            initial={reduce ? false : { scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { scale: 0.9, y: 20 }}
            transition={
              reduce ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 24 }
            }
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-k-lg border-2 border-k-line bg-k-surface p-6 text-center text-k-ink"
          >
            <button
              type="button"
              onClick={onFechar}
              aria-label="Fechar"
              className="absolute right-2 top-2 grid h-12 w-12 place-items-center rounded-k-pill text-k-ink-muted transition-colors duration-kfast hover:bg-k-paper hover:text-k-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-surface"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>

            <div className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-k-md border-2 border-k-yellow-700 bg-k-yellow-500 text-k-yellow-800">
              <KwendiIcon name="perfilComCoroa" className="h-10 w-10" />
            </div>

            <h3 id="premium-interesse-titulo" className="k-h2 mb-1">
              Ndapandula Calwa!
            </h3>
            <p className="k-body-sm font-bold">O teu lugar na lista VIP está guardado.</p>
            <p className="my-1 k-num text-5xl font-extrabold">{total}</p>
            <p className="mb-4 k-body-sm font-bold">exploradores à espera do Kwendi Ouro.</p>

            <p className="mb-4 rounded-k-md border border-k-line bg-k-paper p-3 k-caption leading-snug text-k-ink-muted">
              Avisamos-te em primeiro lugar quando o acesso abrir —{" "}
              <b className="text-k-ink">3 meses por $5</b>, sem renovação automática.
            </p>

            <Button variant="gold" block onClick={onFechar}>
              Continuar
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PremiumInteresseModal;
