/**
 * SocialAuthButtons.tsx
 * Google + Apple buttons. Uses Supabase OAuth and stores the intended return route.
 */

import { useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { lovable } from "@/integrations/lovable";
import { rememberOAuthNext } from "@/lib/authRedirect";

interface Props {
  /** Action verb shown in the toast — "Login" or "Cadastro" */
  mode?: "login" | "signup";
  /** "night" paints the white pills of the dark login screen, Apple first. */
  tone?: "light" | "night";
  onProvider?: (provider: "google" | "apple") => void;
}

const SocialAuthButtons = ({ mode = "login", tone = "light", onProvider }: Props) => {
  const [busyProvider, setBusyProvider] = useState<"google" | "apple" | null>(null);

  const handle = async (provider: "google" | "apple") => {
    if (onProvider) return onProvider(provider);
    setBusyProvider(provider);
    try {
      rememberOAuthNext("/home");
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin + "/auth/callback",
      });
      if (result.error) {
        toast.error(result.error.message || "Não foi possível iniciar o login social.");
        setBusyProvider(null);
        return;
      }
      // Se redirected=true, o browser está a navegar; se não, a sessão já foi
      // gravada por lovable.auth.setSession — o AuthContext irá reagir.
    } catch {
      toast.error("Não foi possível iniciar o login social.");
      setBusyProvider(null);
    }
    // silencioso após redirect
    void mode;
  };

  const base =
    "inline-flex min-h-12 w-full select-none items-center justify-center gap-3 rounded-k-md border-2 px-5 k-body font-extrabold transition-[transform,box-shadow,background-color] duration-kfast ease-[var(--k-ease-standard)] active:translate-y-1 active:shadow-none disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper motion-reduce:transition-none motion-reduce:active:translate-y-0";

  const night =
    "inline-flex min-h-14 w-full select-none items-center justify-center gap-3 rounded-k-md border border-transparent bg-k-surface px-5 k-body font-extrabold text-k-night-bg transition-[background-color,transform] duration-kfast ease-[var(--k-ease-standard)] active:translate-y-0.5 hover:bg-k-night-ink disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-night-focus focus-visible:ring-offset-2 focus-visible:ring-offset-k-night-bg motion-reduce:transition-none motion-reduce:active:translate-y-0";

  const apple = (
    <button
      key="apple"
      type="button"
      onClick={() => handle("apple")}
      disabled={busyProvider !== null}
      className={
        tone === "night"
          ? night
          : `${base} border-k-ink bg-k-ink text-k-surface shadow-[0_3px_0_hsl(var(--k-line-strong))] hover:brightness-110`
      }
    >
      {busyProvider === "apple" ? (
        <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden />
      ) : (
        <AppleIcon className="h-5 w-5" />
      )}
      Continuar com Apple
    </button>
  );

  const google = (
    <button
      key="google"
      type="button"
      onClick={() => handle("google")}
      disabled={busyProvider !== null}
      className={
        tone === "night"
          ? night
          : `${base} border-k-line bg-k-surface text-k-ink shadow-[0_3px_0_hsl(var(--k-line))] hover:bg-k-paper`
      }
    >
      {busyProvider === "google" ? (
        <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden />
      ) : (
        <GoogleIcon className="h-5 w-5" />
      )}
      Continuar com Google
    </button>
  );

  return (
    <div className="flex w-full flex-col gap-3">
      {tone === "night" ? (
        <>
          {apple}
          {google}
        </>
      ) : (
        <>
          {google}
          {apple}
        </>
      )}
    </div>
  );
};

const GoogleIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden>
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.6-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.4 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35 26.7 36 24 36c-5.3 0-9.7-3.4-11.3-8l-6.5 5C9.5 39.5 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2c-.4.4 6.6-4.8 6.6-14.8 0-1.3-.1-2.4-.4-3.5z" />
  </svg>
);

const AppleIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M16.365 1.43c0 1.14-.41 2.22-1.23 3.05-.84.86-2.21 1.52-3.34 1.43-.13-1.1.43-2.27 1.2-3.08.85-.9 2.34-1.58 3.37-1.4zM20.5 17.4c-.55 1.28-.82 1.86-1.53 2.99-1 1.57-2.4 3.53-4.14 3.55-1.55.02-1.95-1.01-4.05-1-2.1.01-2.54 1.02-4.09.99-1.74-.03-3.07-1.79-4.07-3.36C-.36 16.96-.65 11.6 1.91 8.84c1.55-1.66 3.39-2.6 5.21-2.6 1.83 0 2.97 1 4.07 1 1.06 0 1.81-1 3.99-1 1.45 0 2.95.79 4.04 2.17-3.55 1.94-2.97 7.02 1.28 8.99z" />
  </svg>
);

export default SocialAuthButtons;
