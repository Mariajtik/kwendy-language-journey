/**
 * LoginScreen.tsx
 * -----------------
 * Email + password login on the night access surface: deep teal background,
 * the Kwendi logo at the top fading into the teal, then the stacked sign-in
 * pills (Apple, Google, e-mail). Built on the Kwendi design system (tokens only).
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Check, ChevronDown, Loader2, Mail } from "lucide-react";
import logo from "@/assets/logo.jpg";
import PasswordInput from "@/components/PasswordInput";
import SocialAuthButtons from "@/components/SocialAuthButtons";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { isDeviceTrusted } from "@/lib/deviceTrust";

const nightPill =
  "inline-flex min-h-14 w-full select-none items-center justify-center gap-3 rounded-k-md bg-k-surface px-5 k-body font-extrabold text-k-night-bg transition-[background-color,transform] duration-kfast ease-[var(--k-ease-standard)] hover:bg-k-night-ink active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-night-focus focus-visible:ring-offset-2 focus-visible:ring-offset-k-night-bg motion-reduce:transition-none motion-reduce:active:translate-y-0";

const nightLink =
  "rounded-k-sm underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-night-focus";

const LoginScreen = () => {
  const navigate = useNavigate();
  const reduce = useReducedMotion() ?? false;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailOpen, setEmailOpen] = useState(false);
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
      <div className="k-night flex min-h-dvh w-full flex-col items-center justify-center px-5">
        <motion.div
          initial={reduce ? false : { scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: reduce ? 0 : 0.3, ease: [0.2, 0, 0, 1] }}
          className="flex w-full max-w-xs flex-col items-center text-center"
        >
          <span className="grid h-20 w-20 place-items-center rounded-k-pill bg-k-surface text-k-night-bg">
            <Check className="h-10 w-10" strokeWidth={3} aria-hidden />
          </span>
          <h1 className="k-h2 mt-6 text-k-night-ink">Autenticação concluída com sucesso.</h1>
          <button type="button" className={`${nightPill} mt-8`} onClick={() => navigate("/home")}>
            Continuar
          </button>
        </motion.div>
      </div>
    );
  }

  const podeEntrar = /\S+@\S+\.\S+/.test(email) && password.length >= 6;

  return (
    <motion.div
      className="k-night flex min-h-dvh w-full justify-center"
      initial={{ opacity: 0, x: reduce ? 0 : 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: reduce ? 0 : -24 }}
      transition={{ duration: reduce ? 0 : 0.3, ease: [0.2, 0, 0, 1] }}
    >
      <div className="relative flex min-h-dvh w-full max-w-[30rem] flex-col">
        {/* Logo hero: fades into the teal, like the scene image of the reference */}
        <header className="relative shrink-0">
          <img
            src={logo}
            alt="Kwendi"
            draggable={false}
            className="k-night-hero h-[clamp(14rem,34dvh,20rem)] w-full object-cover"
          />
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-k-night-bottom/60 to-transparent"
            aria-hidden
          />
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Voltar"
            className="absolute left-4 top-[max(0.75rem,env(safe-area-inset-top))] grid h-12 w-12 place-items-center rounded-k-pill border border-k-night-ink/25 bg-k-night-bottom/45 text-k-night-ink backdrop-blur-sm transition-colors duration-kfast hover:bg-k-night-surface focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-night-focus"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2.5} aria-hidden />
          </button>
        </header>

        <main className="relative -mt-12 flex flex-1 flex-col px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <header className="flex flex-col items-center text-center">
            <h1 className="k-h1 text-k-night-ink">Entrar na conta</h1>
            <p className="k-body-sm mt-1 text-k-night-ink-muted">Bem-vindo de volta ao Kwendi.</p>
          </header>

          <div className="mt-7">
            <SocialAuthButtons mode="login" tone="night" />
          </div>

          <button
            type="button"
            onClick={() => setEmailOpen((v) => !v)}
            aria-expanded={emailOpen}
            aria-controls="login-email-form"
            className="relative mt-3 inline-flex min-h-14 w-full select-none items-center justify-center gap-3 rounded-k-md border border-k-night-line bg-k-night-surface/70 pl-5 pr-12 k-body font-extrabold text-k-night-ink transition-colors duration-kfast ease-[var(--k-ease-standard)] hover:bg-k-night-surface focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-night-focus focus-visible:ring-offset-2 focus-visible:ring-offset-k-night-bg motion-reduce:transition-none"
          >
            <Mail className="h-5 w-5" strokeWidth={2.4} aria-hidden />
            Continuar com e-mail
            <ChevronDown
              className={`absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 transition-transform duration-kfast motion-reduce:transition-none ${
                emailOpen ? "rotate-180" : ""
              }`}
              aria-hidden
            />
          </button>

          <AnimatePresence initial={false}>
            {emailOpen && (
              <motion.div
                key="email-form"
                initial={reduce ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={{ duration: reduce ? 0 : 0.25, ease: [0.2, 0, 0, 1] }}
                className="overflow-hidden"
              >
                <form
                  id="login-email-form"
                  className="mt-3 rounded-k-lg border border-k-night-line/70 bg-k-night-surface/45 p-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleLogin();
                  }}
                >
                  <label className="k-caption mb-1.5 block text-k-night-ink-muted" htmlFor="login-email">
                    E-mail
                  </label>
                  <input
                    id="login-email"
                    className="input-duo mb-4"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="email@exemplo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />

                  <PasswordInput value={password} onChange={setPassword} showStrength={false} className="mb-1" />

                  <div className="mb-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() => navigate("/forgot-password")}
                      className={`k-body-sm min-h-12 px-1 font-bold text-k-night-focus ${nightLink}`}
                    >
                      Esqueceu a senha?
                    </button>
                  </div>

                  <button type="submit" disabled={!podeEntrar || busy} className={nightPill}>
                    {busy && <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden />}
                    Entrar
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-auto pt-8">
            <p className="k-body-sm text-center text-k-night-ink-muted">
              Ainda não tens conta?{" "}
              <button
                type="button"
                onClick={() => navigate("/signup")}
                className={`min-h-12 px-1 align-middle k-body-sm font-extrabold text-k-night-ink decoration-k-night-focus decoration-2 ${nightLink}`}
              >
                Começar
              </button>
            </p>
            <nav aria-label="Legal" className="mt-1 flex flex-wrap items-center justify-center gap-x-2 k-caption text-k-night-ink-muted">
              <button
                type="button"
                onClick={() => navigate("/privacy")}
                className={`min-h-12 px-1 ${nightLink}`}
              >
                Política de privacidade
              </button>
              <span aria-hidden>·</span>
              <button type="button" onClick={() => navigate("/terms")} className={`min-h-12 px-1 ${nightLink}`}>
                Termos de uso
              </button>
            </nav>
          </div>
        </main>
      </div>
    </motion.div>
  );
};

export default LoginScreen;
