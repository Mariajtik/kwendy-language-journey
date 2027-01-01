/**
 * LoginScreen.tsx
 * -----------------
 * Email + password login on the original Kwendi paper surface: the logo as a
 * hero card, then stacked Google, Apple and e-mail block buttons (.k-block,
 * 3D press) in Nunito. When the dark theme is on in the app settings, the
 * same layout uses the warm night surface instead.
 * Built on the Kwendi design system (tokens only).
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
import { useAcessibilidade } from "@/contexts/AcessibilidadeContext";

const linkBase =
  "rounded-k-sm underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-[3px]";

const backBase =
  "grid h-12 w-12 place-items-center rounded-k-md border-2 border-k-line bg-k-surface text-k-ink shadow-[0_3px_0_hsl(var(--k-line))] transition-[transform,box-shadow,background-color] duration-kfast ease-[var(--k-ease-standard)] hover:bg-k-paper active:translate-y-1 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:active:translate-y-0";

const LoginScreen = () => {
  const navigate = useNavigate();
  const reduce = useReducedMotion() ?? false;
  const { temaEscuro } = useAcessibilidade();
  const dark = temaEscuro;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailOpen, setEmailOpen] = useState(false);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  const surface = dark ? "k-night" : "k-paper-grain app-shell app-shell--form";
  const ink = dark ? "text-k-night-ink" : "text-k-ink";
  const muted = dark ? "text-k-night-ink-muted" : "text-k-ink-muted";
  const link = `${linkBase} ${dark ? "focus-visible:ring-k-blue-500" : "focus-visible:ring-k-blue-700"}`;
  const back = `${backBase} ${
    dark
      ? "focus-visible:ring-k-blue-500 focus-visible:ring-offset-k-night-bg"
      : "focus-visible:ring-k-blue-700 focus-visible:ring-offset-k-paper"
  }`;
  const backPos = dark
    ? "absolute left-4 top-[max(0.75rem,env(safe-area-inset-top))]"
    : "absolute left-7 top-[max(1.75rem,calc(env(safe-area-inset-top)+0.75rem))]";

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
      <div className={`${surface} flex min-h-dvh w-full flex-col items-center justify-center px-5`}>
        <motion.div
          initial={reduce ? false : { scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: reduce ? 0 : 0.3, ease: [0.2, 0, 0, 1] }}
          className="flex w-full max-w-xs flex-col items-center text-center"
        >
          <span className="grid h-20 w-20 place-items-center rounded-k-pill bg-k-green-500 text-k-green-800 shadow-[0_4px_0_hsl(var(--k-green-700))]">
            <Check className="h-10 w-10" strokeWidth={3} aria-hidden />
          </span>
          <h1 className={`k-h2 mt-6 ${ink}`}>Autenticação concluída com sucesso.</h1>
          <button type="button" className="k-block k-block-primary mt-8" onClick={() => navigate("/home")}>
            Continuar
          </button>
        </motion.div>
      </div>
    );
  }

  const podeEntrar = /\S+@\S+\.\S+/.test(email) && password.length >= 6;

  return (
    <motion.div
      className={`${surface} flex min-h-dvh w-full justify-center`}
      initial={{ opacity: 0, x: reduce ? 0 : 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: reduce ? 0 : -24 }}
      transition={{ duration: reduce ? 0 : 0.3, ease: [0.2, 0, 0, 1] }}
    >
      <div className="relative flex min-h-dvh w-full max-w-[30rem] flex-col">
        {/* Logo hero: night fades into the dark surface; paper shows the logo as a card */}
        <header className="relative shrink-0">
          {dark ? (
            <img
              src={logo}
              alt="Kwendi"
              draggable={false}
              className="k-night-hero h-[clamp(14rem,34dvh,20rem)] w-full object-cover"
            />
          ) : (
            <div className="px-4 pt-[max(1rem,env(safe-area-inset-top))]">
              <img
                src={logo}
                alt="Kwendi"
                draggable={false}
                className="h-[clamp(9rem,24dvh,15rem)] w-full rounded-k-lg border-2 border-k-red-700 object-cover shadow-[0_4px_0_hsl(var(--k-red-700))]"
              />
            </div>
          )}
          <button type="button" onClick={() => navigate(-1)} aria-label="Voltar" className={`${backPos} ${back}`}>
            <ArrowLeft className="h-5 w-5" strokeWidth={2.5} aria-hidden />
          </button>
        </header>

        <main
          className={`relative flex flex-1 flex-col px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] ${
            dark ? "-mt-12" : "mt-6"
          }`}
        >
          <header className="flex flex-col items-center text-center">
            <h1 className={`k-h1 ${ink}`}>Entrar na conta</h1>
            <p className={`k-body-sm mt-1 ${muted}`}>Bem-vindo de volta ao Kwendi.</p>
          </header>

          <div className="mt-7">
            <SocialAuthButtons mode="login" tone={dark ? "night" : "light"} />
          </div>

          <button
            type="button"
            onClick={() => setEmailOpen((v) => !v)}
            aria-expanded={emailOpen}
            aria-controls="login-email-form"
            className="k-block k-block-primary k-block-toggle mt-3"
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
                  className={`mt-3 rounded-k-lg border-2 p-4 ${
                    dark
                      ? "border-k-night-line bg-k-night-surface shadow-[0_4px_0_hsl(var(--k-night-bg-bottom))]"
                      : "border-k-line bg-k-surface shadow-[0_4px_0_hsl(var(--k-line))]"
                  }`}
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleLogin();
                  }}
                >
                  <label className={`k-caption mb-1.5 block ${muted}`} htmlFor="login-email">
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
                      className={`k-body-sm min-h-12 px-1 font-extrabold ${dark ? "text-k-red-500" : "text-k-red-700"} ${link}`}
                    >
                      Esqueceu a senha?
                    </button>
                  </div>

                  <button type="submit" disabled={!podeEntrar || busy} className="k-block k-block-primary">
                    {busy && <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden />}
                    Entrar
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-auto pt-8">
            <p className={`k-body-sm text-center ${muted}`}>
              Ainda não tens conta?{" "}
              <button
                type="button"
                onClick={() => navigate("/signup")}
                className={`min-h-12 px-1 align-middle k-body-sm font-extrabold decoration-2 ${
                  dark
                    ? "text-k-yellow-500 decoration-k-yellow-500"
                    : "text-k-red-700 decoration-k-red-700"
                } ${link}`}
              >
                Começar
              </button>
            </p>
            <nav
              aria-label="Legal"
              className={`mt-1 flex flex-wrap items-center justify-center gap-x-2 k-caption ${muted}`}
            >
              <button
                type="button"
                onClick={() => navigate("/privacy")}
                className={`min-h-12 px-1 ${link}`}
              >
                Política de privacidade
              </button>
              <span aria-hidden>·</span>
              <button type="button" onClick={() => navigate("/terms")} className={`min-h-12 px-1 ${link}`}>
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
