/**
 * ForgotPasswordScreen.tsx
 * Front-end only flow:
 *  step 0: pede email + envia "código"
 *  step 1: 6 inputs OTP estilizados
 *  step 2: nova senha + confirmar
 *  step 3: sucesso
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowLeft, Check } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/kwendi/Button";

const ForgotPasswordScreen = () => {
  const navigate = useNavigate();
  const reduce = useReducedMotion() ?? false;
  const [step, setStep] = useState<0 | 1>(0);

  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSendLink = async () => {
    if (!email.includes("@")) {
      toast.error("Insira um email válido");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    if (error) {
      toast.error(error.message || "Não foi possível enviar o email.");
      return;
    }
    setStep(1);
  };

  return (
    <motion.div
      className="k-paper-grain app-shell app-shell--form flex flex-col px-5 py-6"
      style={{ minHeight: "100dvh" }}
      initial={{ opacity: 0, x: reduce ? 0 : 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: reduce ? 0 : -24 }}
      transition={{ duration: reduce ? 0 : 0.3, ease: [0.2, 0, 0, 1] }}
    >
      <button
        type="button"
        onClick={() => (step === 0 ? navigate(-1) : navigate("/login"))}
        aria-label="Voltar"
        className="grid h-12 w-12 flex-shrink-0 place-items-center rounded-k-md border border-k-line bg-k-surface text-k-ink transition-colors duration-kfast hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
      >
        <ArrowLeft className="h-5 w-5" strokeWidth={2.5} aria-hidden />
      </button>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={reduce ? false : { opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, x: -30 }}
          transition={{ duration: reduce ? 0 : 0.25 }}
          className="flex flex-1 flex-col"
        >
          {step === 0 && (
            <>
              <h1 className="k-h1 mt-6 text-k-ink">Esqueceu a senha?</h1>
              <p className="k-body mb-6 mt-2 text-k-ink-muted">
                Enviaremos um link seguro para o seu email. Basta abri-lo para redefinir a senha.
              </p>
              <label className="k-caption mb-1.5 block text-k-ink-muted" htmlFor="forgot-email">
                E-mail
              </label>
              <input
                id="forgot-email"
                className="input-duo mb-6"
                type="email"
                autoComplete="email"
                placeholder="email@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Button
                block
                size="lg"
                className="mt-auto"
                loading={busy}
                onClick={handleSendLink}
                disabled={!/\S+@\S+\.\S+/.test(email)}
              >
                Enviar link
              </Button>
            </>
          )}

          {step === 1 && (
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <motion.span
                initial={reduce ? false : { scale: 0 }}
                animate={{ scale: 1 }}
                transition={reduce ? { duration: 0 } : { type: "spring", duration: 0.5 }}
                className="mb-6 grid h-20 w-20 place-items-center rounded-k-pill bg-k-green-500 text-k-green-800 shadow-[0_4px_0_hsl(var(--k-green-700))]"
              >
                <Check className="h-10 w-10" strokeWidth={3} aria-hidden />
              </motion.span>
              <h1 className="k-h1 text-k-ink">Link enviado.</h1>
              <p className="k-body mb-8 mt-2 text-k-ink-muted">
                Verifique o seu email <strong className="text-k-ink">{email}</strong> e abra o link para redefinir a senha.
              </p>
              <Button block size="lg" className="max-w-xs" onClick={() => navigate("/login")}>
                Voltar ao login
              </Button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
};

export default ForgotPasswordScreen;
