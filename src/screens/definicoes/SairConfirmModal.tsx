/**
 * SairConfirmModal — diálogo de confirmação para "Sair" da conta.
 * Limpa estado local relevante e leva o utilizador ao Splash.
 */
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { LogOut, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/kwendi/Button";
import { toast } from "sonner";

interface Props {
  aberto: boolean;
  onFechar: () => void;
}

const SairConfirmModal = ({ aberto, onFechar }: Props) => {
  const nav = useNavigate();
  const { t } = useTranslation();
  const { signOut } = useAuth();
  const reduce = useReducedMotion() ?? false;
  const [aSair, setASair] = useState(false);

  const confirmar = async () => {
    if (aSair) return;
    setASair(true);
    try {
      await signOut();
      try {
        localStorage.removeItem("kwendi.auth.user");
      } catch { /* noop */ }
      onFechar();
      nav("/welcome", { replace: true });
    } catch (e: any) {
      toast.error(e?.message || "Não foi possível terminar a sessão.");
    } finally {
      setASair(false);
    }
  };

  return (
    <AnimatePresence>
      {aberto && (
        <motion.div
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.18 }}
          onClick={onFechar}
          className="fixed inset-0 z-50 grid place-items-center bg-k-scrim/60 p-4 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="kwendi-sair-title"
            initial={reduce ? false : { scale: 0.92, y: 16 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: reduce ? 1 : 0.96, opacity: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-k-lg border border-k-line bg-k-surface p-6 text-center shadow-k-overlay"
          >
            <button
              type="button"
              onClick={onFechar}
              aria-label={t("sair.fechar", "Fechar")}
              className="absolute right-2 top-2 grid h-12 w-12 place-items-center rounded-k-pill text-k-ink-muted transition-colors hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
            >
              <X className="h-5 w-5" strokeWidth={2.5} aria-hidden />
            </button>
            <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-k-pill bg-k-red-50 text-k-red-700">
              <LogOut className="h-7 w-7" strokeWidth={2.5} aria-hidden />
            </div>
            <h3 id="kwendi-sair-title" className="k-h3 text-k-ink">
              {t("sair.titulo", "Queres mesmo sair?")}
            </h3>
            <p className="k-body-sm mb-5 mt-1 text-k-ink-muted">
              {t("sair.descricao", "Os teus dados ficam guardados. Podes voltar quando quiseres.")}
            </p>
            <div className="flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={onFechar}>
                {t("sair.ficar", "Ficar")}
              </Button>
              <Button className="flex-1" onClick={confirmar} loading={aSair}>
                {aSair ? t("sair.aSair", "A sair…") : t("sair.sair", "Sair")}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SairConfirmModal;
