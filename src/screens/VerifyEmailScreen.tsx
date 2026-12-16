/**
 * VerifyEmailScreen.tsx
 * ---------------------
 * Fluxo real de confirmação de e-mail com o Supabase:
 *  - Após signup, o Supabase envia um e-mail com um LINK de confirmação.
 *  - O utilizador clica no link → o Supabase valida e a app recebe a sessão
 *    via `onAuthStateChange`, e redirecionamos automaticamente para `next`.
 *  - Botão para reenviar o e-mail (cooldown 45s).
 *  - Suporte opcional a inserir um código de 6 dígitos (quando o e-mail
 *    incluir `{{ .Token }}` no template do Supabase).
 */

import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import logo from "@/assets/logo.jpg";
import { Button } from "@/components/kwendi/Button";

const VerifyEmailScreen = () => {
  const navigate = useNavigate();
  const location = useLocation() as { state?: { email?: string; next?: string } };
  const [params] = useSearchParams();
  const reduce = useReducedMotion() ?? false;

  const initialEmail = location.state?.email || params.get("email") || "";
  const next = location.state?.next || "/home";

  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [showCodeInput, setShowCodeInput] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((v) => v - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  // Se o utilizador clicar no link no e-mail e regressar já autenticado,
  // encaminhamos automaticamente para `next`.
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_ev, session) => {
      if (session) {
        toast.success("E-mail confirmado!");
        navigate(next, { replace: true });
      }
    });
    // Também verificar imediatamente caso já haja sessão
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate(next, { replace: true });
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate, next]);

  const verify = async (token: string) => {
    if (!email || token.length !== 6) return;
    setBusy(true);
    const { data, error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token,
      type: "signup",
    });
    setBusy(false);
    if (error) {
      const msg = `${error.message}`.toLowerCase();
      if (msg.includes("expired")) {
        toast.error("Código expirado. Pede um novo.");
      } else if (msg.includes("invalid") || msg.includes("token")) {
        toast.error("Código inválido. Clica antes no link do e-mail.");
      } else {
        toast.error(error.message);
      }
      setCode("");
      return;
    }
    if (!data.session) {
      toast.error("Sessão não estabelecida. Tenta iniciar sessão.");
      setCode("");
      return;
    }
    toast.success("E-mail confirmado!");
    navigate(next, { replace: true });
  };

  const resend = async () => {
    if (!/\S+@\S+\.\S+/.test(email) || cooldown > 0) return;
    setResending(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/home` },
    });
    setResending(false);
    if (error) {
      toast.error(error.message || "Não foi possível reenviar o e-mail.");
      return;
    }
    toast.success("E-mail reenviado. Verifica a tua caixa de entrada.");
    setCooldown(45);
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
          className="mb-4 h-16 w-16 rounded-k-md border border-k-line object-cover shadow-k-rest"
        />
        <span className="mb-4 grid h-16 w-16 place-items-center rounded-k-md border-2 border-k-line bg-k-red-50 text-k-red-700 shadow-k-rest">
          <MailCheck className="h-8 w-8" strokeWidth={2.5} aria-hidden />
        </span>
        <h1 className="k-h1 text-k-ink">Confirma o teu e-mail</h1>
        <p className="k-body-sm mt-2 max-w-xs text-k-ink-muted">
          Enviámos um e-mail para <b className="text-k-ink">{email || "o teu endereço"}</b>. Abre-o e
          clica no link "Confirm your mail" para ativar a conta. Volta aqui —
          entramos automaticamente assim que a confirmação for concluída.
        </p>
        <p className="k-caption mt-2 text-k-ink-muted">
          Não recebeste? Verifica a pasta de spam.
        </p>
      </header>

      <div className="mt-7">
        {!initialEmail && (
          <input
            className="input-duo mb-4"
            type="email"
            placeholder="O teu e-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        )}

        <Button
          block
          size="lg"
          onClick={resend}
          loading={resending}
          disabled={cooldown > 0 || !/\S+@\S+\.\S+/.test(email)}
        >
          {cooldown > 0 ? `Reenviar em ${cooldown}s` : "Reenviar e-mail"}
        </Button>

        <button
          type="button"
          onClick={() => setShowCodeInput((v) => !v)}
          className="k-body-sm mx-auto mt-4 grid min-h-12 place-items-center rounded-k-sm px-2 font-extrabold text-k-ink-muted underline-offset-4 hover:text-k-ink hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
        >
          {showCodeInput ? "Ocultar código" : "Tenho um código de 6 dígitos"}
        </button>
      </div>

      {showCodeInput && (
        <>
          <div className="my-4 flex justify-center">
            <InputOTP
              maxLength={6}
              value={code}
              onChange={(v) => {
                setCode(v);
                if (v.length === 6) verify(v);
              }}
            >
              <InputOTPGroup>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <InputOTPSlot
                    key={i}
                    index={i}
                    className="h-12 w-11 rounded-k-md border-2 !border-l-2 border-k-line bg-k-surface text-xl font-extrabold text-k-ink !ring-k-blue-700 !ring-offset-k-paper first:!rounded-l-[var(--k-radius-md)] first:!border-l-2 last:!rounded-r-[var(--k-radius-md)]"
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>
          <Button
            block
            size="lg"
            variant="secondary"
            loading={busy}
            disabled={code.length !== 6 || !/\S+@\S+\.\S+/.test(email)}
            onClick={() => verify(code)}
          >
            Confirmar código
          </Button>
        </>
      )}
    </motion.div>
  );
};

export default VerifyEmailScreen;
