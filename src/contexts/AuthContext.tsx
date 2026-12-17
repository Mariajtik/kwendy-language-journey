/**
 * AuthContext.tsx
 * ----------------
 * Autenticação Supabase real. Expõe `user`, `session`, `loading` e helpers
 * de sign-in/sign-up/OAuth/reset. Sincroniza também `localStorage["kwendi.auth.user"]`
 * para manter compatibilidade com o código legado do app que ainda lê essa chave.
 */

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
// Regista todos os espelhos localStorage ⇄ Supabase (side-effect import).
import { clearAllLocal, hydrateAll } from "@/lib/backend/mirror";
// Regista todos os espelhos localStorage ⇄ Supabase (side-effect import).
import "@/lib/backend/registry";
// Remove legacy local visitor records as soon as the app starts.
import "@/lib/adminRegistry";

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  isStealth: boolean;
  /** True after the profile row (tipo de conta) was read. Prevents a flash before stealth is known. */
  perfilPronto: boolean;
  stealthValido: boolean;
  stealthExpiraEm: string | null;
  loading: boolean;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue>({
  session: null,
  user: null,
  isStealth: false,
  perfilPronto: false,
  stealthValido: false,
  stealthExpiraEm: null,
  loading: true,
  signOut: async () => {},
});

function getProfileName(user: User) {
  const m = (user.user_metadata ?? {}) as Record<string, any>;
  return m.nome ?? m.full_name ?? m.name ?? user.email?.split("@")[0] ?? "Utilizador";
}

async function syncBackendUser(user: User | null) {
  if (!user) return;
  const nome = getProfileName(user);
  const meta = (user.user_metadata ?? {}) as Record<string, any>;
  const avatarUrl: string | null =
    meta.avatar_url ?? meta.picture ?? meta.foto ?? null;
  await supabase
    .from("profiles")
    .update({ nome, ...(avatarUrl ? { avatar_url: avatarUrl } : {}) })
    .eq("id", user.id);
}

async function finalizeConfirmedStealth(user: User): Promise<boolean> {
  if (user.is_anonymous || !user.email_confirmed_at) return false;
  const { data: profile } = await supabase
    .from("profiles")
    .select("tipo")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.tipo !== "stealth") return false;
  const { data, error } = await supabase.functions.invoke("stealth-convert", {
    body: { action: "finalize" },
  });
  return !error && data?.ok === true;
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileTipo, setProfileTipo] = useState<"signup" | "stealth" | null>(null);
  const [stealthExpiraEm, setStealthExpiraEm] = useState<string | null>(null);
  const [perfilPronto, setPerfilPronto] = useState(false);

  async function loadProfileMeta(uid: string) {
    const { data } = await supabase
      .from("profiles")
      .select("tipo, stealth_expira_em")
      .eq("id", uid)
      .maybeSingle();
    setProfileTipo((data?.tipo as "signup" | "stealth") ?? "signup");
    setStealthExpiraEm(data?.stealth_expira_em ?? null);
    setPerfilPronto(true);
  }

  useEffect(() => {
    // Regista listener PRIMEIRO. Callback síncrono: nunca await aqui
    // (evita deadlocks nos eventos do Supabase).
    const { data: sub } = supabase.auth.onAuthStateChange((_ev, s) => {
      setSession(s);
      setUser(s?.user ?? null);
      if (s?.user) {
        // fire-and-forget
        setTimeout(() => {
          void syncBackendUser(s.user);
            void finalizeConfirmedStealth(s.user)
              .catch(() => false)
              .then(() => loadProfileMeta(s.user.id))
              .catch(() => setPerfilPronto(true));
          void hydrateAll(s.user.id);
        }, 0);
      } else {
        setProfileTipo(null);
        setStealthExpiraEm(null);
        setPerfilPronto(false);
        clearAllLocal();
      }
    });
    // Depois lê sessão existente
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      if (data.session?.user) {
        const sessionUser = data.session.user;
        void syncBackendUser(sessionUser);
        void finalizeConfirmedStealth(sessionUser)
          .catch(() => false)
          .then(() => loadProfileMeta(sessionUser.id))
          .catch(() => setPerfilPronto(true));
        void hydrateAll(sessionUser.id);
      } else {
        setPerfilPronto(false);
      }
      setLoading(false);
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  const isStealth = profileTipo === "stealth";
  const stealthValido = !!(
    isStealth &&
    stealthExpiraEm &&
    new Date(stealthExpiraEm).getTime() > Date.now()
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user,
      isStealth,
      perfilPronto,
      stealthValido,
      stealthExpiraEm,
      loading,
      signOut: async () => {
        await supabase.auth.signOut();
        clearAllLocal();
      },
    }),
    [session, user, isStealth, perfilPronto, stealthValido, stealthExpiraEm, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);