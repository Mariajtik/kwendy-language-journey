/**
 * DefinicoesScreen — lista principal de definições.
 * Acessível apenas via o ícone de engrenagem no Perfil.
 * Cartão de identidade no topo, secções semânticas, valores inline,
 * cartão VIP com acento dourado e rodapé com versão.
 */
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Accessibility,
  Bell,
  ChevronRight,
  Globe,
  Info,
  LogOut,
  MessageSquare,
  User as UserIcon,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import DefHeader from "@/screens/definicoes/_DefHeader";
import SairConfirmModal from "@/screens/definicoes/SairConfirmModal";
import FeedbackModal from "@/components/legal/FeedbackModal";
import KwendiIcon from "@/components/icons/KwendiIcon";
import { Card } from "@/components/kwendi/Card";
import defaultAvatar from "@/assets/avatar.jpg";
import { useAuth } from "@/contexts/AuthContext";
import { useAcessibilidade } from "@/contexts/AcessibilidadeContext";
import { usePremium } from "@/contexts/PremiumContext";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import AudioManager from "@/utils/audio";

const NOTIF_KEY = "kwendi.def.notif";

const FOCUS_ROW =
  "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-inset";

const lerNotifAtivas = (): boolean => {
  try {
    const raw = window.localStorage.getItem(NOTIF_KEY);
    if (!raw) return true;
    return { lembretes: true, ...JSON.parse(raw) }.lembretes !== false;
  } catch {
    return true;
  }
};

const DefinicoesScreen = () => {
  const nav = useNavigate();
  const { t, i18n } = useTranslation();
  const reduce = useReducedMotion() ?? false;
  const { user, isStealth } = useAuth();
  const { autoPlayAudio, temaEscuro, fundoBranco } = useAcessibilidade();
  const { ativo: premiumAtivo, toggle: togglePremium } = usePremium();
  const [sairAberto, setSairAberto] = useState(false);
  const [feedbackAberto, setFeedbackAberto] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [notifAtivas] = useState(lerNotifAtivas);

  useEffect(() => {
    if (!user || isStealth) {
      setAvatarUrl(null);
      return;
    }
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("avatar_url")
        .eq("id", user.id)
        .maybeSingle();
      if (!cancelled && data?.avatar_url) setAvatarUrl(data.avatar_url);
    })();
    return () => {
      cancelled = true;
    };
  }, [user, isStealth]);

  /* Som próprio do interruptor: fanfarra ao ligar, clique ao desligar. */
  const alternarDegustacao = () => {
    const vaiLigar = !premiumAtivo;
    togglePremium();
    if (vaiLigar) AudioManager.play("achievement");
    else AudioManager.play("click");
  };

  /* Identidade: conta real ou Modo Furtivo / sem sessão. */
  const anonimo = !user || isStealth;
  const meta = (user?.user_metadata ?? {}) as Record<string, unknown>;
  const nome = anonimo
    ? t("def.anonimo", "Modo Furtivo — Anónimo")
    : (meta.nome as string) ||
      (meta.full_name as string) ||
      (meta.name as string) ||
      user?.email?.split("@")[0] ||
      t("def.utilizador", "Utilizador");
  const subIdentidade = anonimo
    ? t("def.semConta", "Sem conta neste dispositivo")
    : (user?.email ?? "");
  const avatarSrc =
    (avatarUrl ||
      (meta.avatar_url as string) ||
      (meta.picture as string) ||
      defaultAvatar) as string;

  const idiomaValor = i18n.language?.startsWith("en")
    ? "English"
    : i18n.language?.startsWith("fr")
      ? "Français"
      : "Português (AO)";

  const notifValor = notifAtivas
    ? t("def.notifAtivas", "Ativas")
    : t("def.notifSilenciosas", "Silenciosas");

  const acessValor = reduce
    ? t("def.acessReduzido", "Reduzido")
    : autoPlayAudio
      ? t("def.acessVozAtiva", "Voz ativa")
      : temaEscuro
        ? t("def.acessTemaEscuro", "Tema escuro")
        : fundoBranco
          ? t("def.acessFundoSimples", "Fundo simples")
          : t("def.acessPadrao", "Padrão");

  const preferencias: { icon: LucideIcon; label: string; valor: string; onClick: () => void }[] = [
    {
      icon: UserIcon,
      label: t("def.conta", "Conta"),
      valor: "",
      onClick: () => nav("/profile/conta"),
    },
    {
      icon: Bell,
      label: t("def.notificacoes", "Notificações"),
      valor: notifValor,
      onClick: () => nav("/profile/notificacoes"),
    },
    {
      icon: Accessibility,
      label: t("def.acessibilidade", "Acessibilidade"),
      valor: acessValor,
      onClick: () => nav("/profile/acessibilidade"),
    },
    {
      icon: Globe,
      label: t("def.idioma", "Idioma do App"),
      valor: idiomaValor,
      onClick: () => nav("/profile/idioma"),
    },
  ];

  return (
    <motion.div
      className="app-shell app-shell--reading k-paper-grain"
      style={{ minHeight: "100dvh" }}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      <DefHeader titulo={t("def.titulo", "Definições")} subtitulo={t("def.subtitulo", "Preferências e conta")} />
      <div className="space-y-6 px-4 py-5 pb-32">
        {/* Identidade — atalho para a Conta */}
        <Card tone="flat" className="overflow-hidden">
          <button
            type="button"
            onClick={() => nav("/profile/conta")}
            className={cn(
              "flex min-h-12 w-full items-center gap-3 p-4 text-left transition-colors duration-kfast hover:bg-k-paper",
              FOCUS_ROW,
            )}
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-k-pill border-2 border-k-line bg-k-sunken">
              {anonimo ? (
                <UserIcon className="h-6 w-6 text-k-ink-muted" strokeWidth={2.5} aria-hidden />
              ) : (
                <img src={avatarSrc} alt="" className="h-full w-full object-cover" />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block k-overline text-k-ink-subtle">{t("def.aTuaConta", "A tua conta")}</span>
              <span className="block truncate k-body font-extrabold text-k-ink">{nome}</span>
              <span className="block truncate k-caption text-k-ink-muted">{subIdentidade}</span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-k-ink-subtle" aria-hidden />
          </button>
        </Card>

        {/* Conta e preferências */}
        <section aria-labelledby="def-sec-preferencias">
          <h2 id="def-sec-preferencias" className="mb-2 px-1 k-overline font-extrabold text-k-ink-muted">
            {t("def.secaoPreferencias", "Conta e preferências")}
          </h2>
          <Card tone="flat" className="overflow-hidden divide-y divide-k-line">
            {preferencias.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className={cn(
                  "flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-kfast hover:bg-k-paper",
                  FOCUS_ROW,
                )}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <item.icon className="h-5 w-5 shrink-0 text-k-ink-muted" strokeWidth={2.5} aria-hidden />
                  <span className="k-body font-extrabold text-k-ink">{item.label}</span>
                </span>
                <span className="flex min-w-0 shrink-0 items-center gap-1.5">
                  {item.valor && (
                    <span className="truncate k-caption font-bold text-k-ink-muted">{item.valor}</span>
                  )}
                  <ChevronRight className="h-4 w-4 shrink-0 text-k-ink-subtle" aria-hidden />
                </span>
              </button>
            ))}
          </Card>
        </section>

        {/* Kwendi VIP — degustação */}
        <section aria-labelledby="def-sec-vip">
          <h2 id="def-sec-vip" className="mb-2 px-1 k-overline font-extrabold text-k-ink-muted">
            {t("def.secaoVip", "Kwendi VIP · Degustação")}
          </h2>
          <Card tone="flat" className="border-2 border-k-yellow-700 p-4">
            <button
              type="button"
              role="switch"
              aria-checked={premiumAtivo}
              aria-label={t("def.degustacaoTitulo", "Degustação Kwendi VIP")}
              onClick={alternarDegustacao}
              data-sfx-silent="true"
              className={cn(
                "flex min-h-12 w-full items-start gap-3 rounded-k-sm text-left",
                FOCUS_ROW,
              )}
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-k-sm border-2 border-k-yellow-700 bg-k-yellow-50 text-k-yellow-700">
                <KwendiIcon name="perfilComCoroa" className="h-6 w-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-1.5">
                  <span className="block k-body font-extrabold text-k-ink">
                    {t("def.degustacaoTitulo", "Degustação Kwendi VIP")}
                  </span>
                  {premiumAtivo && (
                    <span className="inline-flex items-center rounded-k-pill border border-k-yellow-700 bg-k-yellow-500 px-2 py-0.5 k-caption font-extrabold uppercase tracking-wide text-k-yellow-800">
                      {t("def.vipAtivo", "VIP ativo")}
                    </span>
                  )}
                </span>
                <span className="mt-1 block k-caption leading-snug text-k-ink-muted">
                  {premiumAtivo
                    ? t(
                        "def.vipBeneficios",
                        "Vidas infinitas · IA com sotaque angolano · Todas as lendas desbloqueadas",
                      )
                    : t(
                        "def.vipConvite",
                        "Experimenta enquanto é grátis tudo o que temos para te oferecer!",
                      )}
                </span>
              </span>
              <span
                aria-hidden
                className={cn(
                  "relative mt-0.5 h-9 w-16 shrink-0 rounded-k-pill border-2 transition-colors duration-kfast",
                  premiumAtivo ? "border-k-yellow-700 bg-k-yellow-500" : "border-k-line bg-k-sunken",
                )}
              >
                <motion.span
                  className={cn(
                    "absolute left-1 top-1 h-6 w-6 rounded-k-pill border-2 bg-k-surface",
                    premiumAtivo ? "border-k-yellow-700" : "border-k-line",
                  )}
                  initial={false}
                  animate={{ x: premiumAtivo ? 28 : 0 }}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 30 }}
                />
              </span>
            </button>
          </Card>
        </section>

        {/* Apoio e legal */}
        <section aria-labelledby="def-sec-apoio">
          <h2 id="def-sec-apoio" className="mb-2 px-1 k-overline font-extrabold text-k-ink-muted">
            {t("def.secaoApoio", "Apoio")}
          </h2>
          <Card tone="flat" className="overflow-hidden divide-y divide-k-line">
            <button
              type="button"
              onClick={() => nav("/profile/sobre")}
              className={cn(
                "flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-kfast hover:bg-k-paper",
                FOCUS_ROW,
              )}
            >
              <span className="flex min-w-0 items-center gap-3">
                <Info className="h-5 w-5 shrink-0 text-k-ink-muted" strokeWidth={2.5} aria-hidden />
                <span className="k-body font-extrabold text-k-ink">{t("def.sobre", "Sobre o Kwendi")}</span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-k-ink-subtle" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setFeedbackAberto(true)}
              className={cn(
                "flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-kfast hover:bg-k-paper",
                FOCUS_ROW,
              )}
            >
              <span className="flex min-w-0 items-center gap-3">
                <MessageSquare className="h-5 w-5 shrink-0 text-k-ink-muted" strokeWidth={2.5} aria-hidden />
                <span className="k-body font-extrabold text-k-ink">
                  {t("def.feedback", "Enviar feedback / Reportar problema")}
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-k-ink-subtle" aria-hidden />
            </button>
          </Card>
        </section>

        {/* Sessão — isolada para evitar toques acidentais */}
        <section aria-labelledby="def-sec-sessao">
          <h2 id="def-sec-sessao" className="mb-2 px-1 k-overline font-extrabold text-k-ink-muted">
            {t("def.secaoSessao", "Sessão")}
          </h2>
          <Card tone="flat" className="overflow-hidden">
            <button
              type="button"
              onClick={() => setSairAberto(true)}
              className={cn(
                "flex min-h-12 w-full items-center gap-3 px-4 py-3 text-left text-k-red-700 transition-colors duration-kfast hover:bg-k-red-50",
                FOCUS_ROW,
              )}
            >
              <LogOut className="h-5 w-5 shrink-0" strokeWidth={2.5} aria-hidden />
              <span className="k-body font-extrabold">{t("def.terminarSessao", "Terminar sessão")}</span>
            </button>
          </Card>
        </section>

        {/* Rodapé cultural */}
        <footer className="pt-2 text-center">
          <p className="inline-flex flex-wrap items-center justify-center gap-1 k-caption text-k-ink-subtle">
            <span>{t("def.rodape", "Kwendi v0.1.0 (Beta) · Feito com")}</span>
            <KwendiIcon name="coracao" className="h-4 w-4" />
            <span>{t("def.rodapeFim", "em Angola")}</span>
          </p>
        </footer>
      </div>

      <SairConfirmModal aberto={sairAberto} onFechar={() => setSairAberto(false)} />
      <FeedbackModal open={feedbackAberto} onClose={() => setFeedbackAberto(false)} />
    </motion.div>
  );
};

export default DefinicoesScreen;
