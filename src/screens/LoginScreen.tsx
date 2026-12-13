/**
 * LoginScreen.tsx
 * -----------------
 * Email + password login. Built on the Kwendi design system (tokens only).
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Check } from "lucide-react";
import logo from "@/assets/logo.jpg";
import PasswordInput from "@/components/PasswordInput";
import SocialAuthButtons from "@/components/SocialAuthButtons";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { isDeviceTrusted } from "@/lib/deviceTrust";
import { Button } from "@/components/kwendi/Button";

const LoginScreen = () => {
  const navigate = useNavigate();
  const reduce = useReducedMotion() ?? false;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleLogin = async () => {
    if (!/\S+@\S+\.\S+/.test(email)) {
      toast.error("Introduz um e-mail válido.");
      return;
    }
    if (password.length < 6) {
      toast.error("A senha deve ter pelo menos 6 caracteres.");
      return;
    }
    setBusy(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (error) {
      const msg = `${error.message}`.toLowerCase();
      if (msg.includes("confirm") || msg.includes("not confirmed")) {
        toast.error("O teu e-mail ainda não foi confirmado. Verifica a tua caixa de entrada.");
        navigate("/verify-email", { state: { email, next: "/home" } });
        return;
      }
      if (msg.includes("invalid login") || msg.includes("credentials")) {
        toast.error("E-mail ou senha incorretos.");
        return;
      }
      if (msg.includes("rate")) {
        toast.error("Demasiadas tentativas. Aguarda uns segundos.");
        return;
      }
      toast.error(error.message || "Credenciais inválidas.");
      return;
    }
    if (!data.session) {
      toast.error("Sessão não estabelecida. Tente novamente.");
      return;
    }
    // Se o dispositivo já foi validado nos últimos 30d, vai direto para /home.
    const trusted = await isDeviceTrusted(data.session.user.id);
    if (trusted) {
      setSuccess(true);
      setTimeout(() => navigate("/home", { replace: true }), 600);
      return;
    }
    // Caso contrário, exige OTP.
    navigate("/auth/otp", { state: { purpose: "login", next: "/home" }, replace: true });
  };

  /* ---- SUCCESS STATE ---- */
  if (success) {
    return (
      <div
        className="k-paper-grain app-shell app-shell--form flex flex-col items-center justify-center px-5"
        style={{ minHeight: "100dvh" }}
      >
        <motion.div
          initial={reduce ? false : { scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: reduce ? 0 : 0.3, ease: [0.2, 0, 0, 1] }}
          className="flex w-full max-w-xs flex-col items-center text-center"
        >
          <span className="grid h-20 w-20 place-items-center rounded-k-pill bg-k-green-500 text-k-green-800 shadow-[0_4px_0_hsl(var(--k-green-700))]">
            <Check className="h-10 w-10" strokeWidth={3} aria-hidden />
          </span>
          <h1 className="k-h2 mt-6 text-k-ink">Autenticação concluída com sucesso.</h1>
          <Button block size="lg" className="mt-8" onClick={() => navigate("/home")}>
            Continuar
          </Button>
        </motion.div>
      </div>
    );
  }

  const podeEntrar = /\S+@\S+\.\S+/.test(email) && password.length >= 6;

  return (
    <motion.div
      className="k-paper-grain app-shell app-shell--form flex flex-col px-5 py-6"
      style={{ minHeight: "100dvh" }}
      initial={{ opacity: 0, x: reduce ? 0 : 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: reduce ? 0 : -24 }}
      transition={{ duration: reduce ? 0 : 0.3, ease: [0.2, 0, 0, 1] }}
    >
      {/* Header */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        aria-label="Voltar"
        className="grid h-12 w-12 flex-shrink-0 place-items-center rounded-k-md border border-k-line bg-k-surface text-k-ink transition-colors duration-kfast hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
      >
        <ArrowLeft className="h-5 w-5" strokeWidth={2.5} aria-hidden />
      </button>

      <header className="mt-6 flex flex-col items-center text-center">
        <img
          src={logo}
          alt="Kwendi"
          className="h-16 w-16 rounded-k-md border border-k-line object-cover shadow-k-rest"
        />
        <h1 className="k-h1 mt-4 text-k-ink">Entrar na conta</h1>
        <p className="k-body-sm mt-1 text-k-ink-muted">Bem-vindo de volta ao Kwendi.</p>
      </header>

      <div className="mt-7">
        <SocialAuthButtons mode="login" />
      </div>

      {/* Separator */}
      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-k-line" />
        <span className="k-overline text-k-ink-subtle">ou</span>
        <div className="h-px flex-1 bg-k-line" />
      </div>

      {/* Form fields */}
      <label className="k-caption mb-1.5 block text-k-ink-muted" htmlFor="login-email">
        E-mail
      </label>
      <input
        id="login-email"
        className="input-duo mb-4"
        type="email"
        autoComplete="email"
        placeholder="email@exemplo.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <PasswordInput value={password} onChange={setPassword} showStrength={false} className="mb-1" />

      <button
        type="button"
        onClick={() => navigate("/forgot-password")}
        className="k-body-sm mb-4 min-h-12 self-end rounded-k-sm px-1 text-k-red-700 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
      >
        Esqueceu a senha?
      </button>

      <Button block size="lg" onClick={handleLogin} disabled={!podeEntrar} loading={busy}>
        Entrar
      </Button>

      <p className="k-body-sm mt-6 text-center text-k-ink-muted">
        Ainda não tens conta?{" "}
        <button
          type="button"
          onClick={() => navigate("/signup")}
          className="min-h-12 rounded-k-sm font-extrabold text-k-red-700 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
        >
          Começar
        </button>
      </p>
    </motion.div>
  );
};

export default LoginScreen;
