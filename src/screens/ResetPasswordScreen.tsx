/**
 * ResetPasswordScreen.tsx
 * -----------------------
 * Aterrissagem do link de recuperação de senha. Supabase redireciona para
 * `${origin}/reset-password` com `type=recovery` no hash. Aqui o utilizador
 * define a nova senha via `supabase.auth.updateUser({ password })`.
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Check } from "lucide-react";
import PasswordInput, { getPasswordStrength } from "@/components/PasswordInput";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/kwendi/Button";

const ResetPasswordScreen = () => {
  const navigate = useNavigate();
  const reduce = useReducedMotion() ?? false;
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async () => {
    if (getPasswordStrength(newPwd) < 2) {
      toast.error("A senha está fraca demais");
      return;
    }
    if (newPwd !== confirmPwd) {
      toast.error("As senhas não coincidem");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: newPwd });
    setBusy(false);
    if (error) {
      toast.error("Não foi possível redefinir. Peça um novo link.");
      return;
    }
    setDone(true);
  };

  if (done) {
    return (
      <motion.div
        className="k-paper-grain app-shell app-shell--form flex flex-col items-center justify-center px-5"
        style={{ minHeight: "100dvh" }}
        initial={reduce ? false : { scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: reduce ? 0 : 0.3, ease: [0.2, 0, 0, 1] }}
      >
        <div className="flex w-full max-w-xs flex-col items-center text-center">
          <span className="grid h-20 w-20 place-items-center rounded-k-pill bg-k-green-500 text-k-green-800 shadow-[0_4px_0_hsl(var(--k-green-700))]">
            <Check className="h-10 w-10" strokeWidth={3} aria-hidden />
          </span>
          <h1 className="k-h2 mt-6 text-k-ink">Senha atualizada com sucesso.</h1>
          <Button block size="lg" className="mt-8" onClick={() => navigate("/login")}>
            Ir para o login
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="k-paper-grain app-shell app-shell--form flex flex-col px-5 py-6"
      style={{ minHeight: "100dvh" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.3 }}
    >
      <button
        type="button"
        onClick={() => navigate("/login")}
        aria-label="Voltar"
        className="grid h-12 w-12 flex-shrink-0 place-items-center rounded-k-md border border-k-line bg-k-surface text-k-ink transition-colors duration-kfast hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
      >
        <ArrowLeft className="h-5 w-5" strokeWidth={2.5} aria-hidden />
      </button>
      <h1 className="k-h1 mt-6 text-k-ink">Nova senha</h1>
      <p className="k-body mb-6 mt-2 text-k-ink-muted">Escolha uma senha forte.</p>
      <PasswordInput value={newPwd} onChange={setNewPwd} placeholder="Nova senha" className="mb-4" />
      <PasswordInput
        value={confirmPwd}
        onChange={setConfirmPwd}
        placeholder="Confirmar senha"
        showStrength={false}
        className="mb-6"
      />
      <Button
        block
        size="lg"
        className="mt-auto"
        loading={busy}
        onClick={submit}
        disabled={getPasswordStrength(newPwd) < 2 || newPwd !== confirmPwd}
      >
        Redefinir senha
      </Button>
    </motion.div>
  );
};

export default ResetPasswordScreen;
