/**
 * ProfileScreen.tsx
 * -----------------
 * Full-screen profile: header, two tabs (Perfil, Comunidade), overview,
 * progress, milestones, achievements and the "Mais" links.
 * UI only — data comes from the same hooks and Supabase calls as before.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Share2,
  Settings,
  ChevronRight,
  User as UserIcon,
  Plus,
  Lock,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import defaultAvatar from "@/assets/avatar.jpg";
import BottomNav from "@/components/BottomNav";
import CommunityFeed from "@/components/CommunityFeed";
import DiamanteNegro from "@/components/icons/DiamanteNegro";
import KwendiIcon, { type KwendiIconName } from "@/components/icons/KwendiIcon";
import { useSaldo } from "@/hooks/useSaldo";
import { usePremium } from "@/contexts/PremiumContext";
import { useMissoes } from "@/hooks/useMissoes";
import BadgeStar from "@/components/missoes/BadgeStar";
import ConquistaModal from "@/components/missoes/ConquistaModal";
import type { ConquistaView } from "@/hooks/useMissoes";
import { CONQUISTAS } from "@/data/conquistas";
import trofeu from "@/assets/missoes/trofeu.png";
import { getStat, STATS } from "@/lib/stats";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PublicProfileSheet } from "@/components/PublicProfileSheet";
import { Button } from "@/components/kwendi/Button";
import { Card } from "@/components/kwendi/Card";
import { ProgressBar } from "@/components/kwendi/ProgressBar";
import { cn } from "@/lib/utils";

const TOTAL_LETRAS = 23;

/* ----- Base defaults (overridden by real profile data below) ----- */
const profileBase = {
  level: 1,
  following: 0,
  followers: 0,
  moduleProgress: { current: 1, total: 5, name: "Saúda a tua comunidade" },
};

const Diamond = DiamanteNegro;

type Tab = "perfil" | "comunidade";

const ProfileScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = location.state as { tab?: string; subTab?: string } | null;
  const { t } = useTranslation();
  const { user } = useAuth();
  const reduce = useReducedMotion() ?? false;
  const [tab, setTab] = useState<Tab>(routeState?.tab === "comunidade" ? "comunidade" : "perfil");
  const [scrolled, setScrolled] = useState(false);
  const [conquistaAberta, setConquistaAberta] = useState<ConquistaView | null>(null);

  /* Compact bar appears after the curved red header scrolls away. */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 150);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const [dbProfile, setDbProfile] = useState<{
    nome: string | null;
    avatar_url: string | null;
    created_at: string | null;
  }>({ nome: null, avatar_url: null, created_at: null });
  const [counts, setCounts] = useState({ seguidores: 0, seguindo: 0 });
  const [amigos, setAmigos] = useState<
    { id: string; nome: string | null; avatar_url: string | null; xp: number }[]
  >([]);
  const [amigosOpen, setAmigosOpen] = useState<null | "seguidores" | "seguindo">(null);
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
  const { saldo } = useSaldo();
  const { ativo: premium } = usePremium();
  const { conquistas, resgatarConquista } = useMissoes();

  const carregarAmigos = useCallback(async () => {
    if (!user) return;
    const { data: c } = await supabase.rpc("contar_amizades", { _uid: user.id });
    if (c && c.length > 0) {
      setCounts({
        seguidores: (c[0] as any).seguidores ?? 0,
        seguindo: (c[0] as any).seguindo ?? 0,
      });
    }
    const { data: lst } = await supabase.rpc("listar_amigos", { _uid: user.id });
    setAmigos((lst ?? []) as any);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("nome, avatar_url, created_at")
        .eq("id", user.id)
        .maybeSingle();
      if (!cancelled && data) {
        setDbProfile({
          nome: data.nome ?? null,
          avatar_url: data.avatar_url ?? null,
          created_at: data.created_at ?? null,
        });
      }
      await carregarAmigos();
    })();
    return () => {
      cancelled = true;
    };
  }, [user, carregarAmigos]);

  const desbloqueadas = useMemo(
    () => conquistas.filter((c) => c.desbloqueada),
    [conquistas]
  );
  const totalConquistas = CONQUISTAS.length;

  // Marcos: 4 patamares lineares de progresso pessoal
  const marcos = useMemo(() => {
    const completo = profileBase.moduleProgress.current >= profileBase.moduleProgress.total;
    const guardadas = (() => {
      try {
        return JSON.parse(localStorage.getItem(STATS.cadernoGuardadas) ?? "[]").length as number;
      } catch {
        return 0;
      }
    })();
    const alfabeto = getStat(STATS.alfabetoEscutas);
    return [
      { label: `${t("profile.nvPrefix", "Nv")} 5`,  unlocked: saldo.xp >= 2000, trophy: undefined as string | undefined },
      { label: `${t("profile.nvPrefix", "Nv")} 10`, unlocked: saldo.xp >= 5000, trophy: undefined as string | undefined },
      { label: t("profile.modulo1", "Módulo 1"),    unlocked: completo,         trophy: undefined as string | undefined },
      { label: `30 ${t("profile.diasSuf", "dias")}`,unlocked: saldo.ofensiva >= 30, trophy: trofeu },
      { label: t("profile.caderno50", "Caderno 50"),unlocked: guardadas >= 50,    trophy: undefined },
      { label: t("profile.alfabetoMarco", "Alfabeto"), unlocked: alfabeto >= TOTAL_LETRAS, trophy: undefined },
    ];
  }, [saldo.xp, saldo.ofensiva, t]);

  const meta = (user?.user_metadata ?? {}) as Record<string, any>;
  const username =
    dbProfile.nome ??
    meta.nome ??
    meta.full_name ??
    meta.name ??
    user?.email?.split("@")[0] ??
    "Convidado";
  const avatarSrc = dbProfile.avatar_url || meta.avatar_url || meta.picture || defaultAvatar;
  const memberSince = (() => {
    const iso = dbProfile.created_at ?? user?.created_at ?? null;
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleDateString(undefined, { month: "long", year: "numeric" });
    } catch {
      return "—";
    }
  })();
  const profile = {
    ...profileBase,
    following: counts.seguindo,
    followers: counts.seguidores,
    username,
    memberSinceKey: memberSince,
    streak: premium ? Math.max(saldo.ofensiva, 1) : saldo.ofensiva,
    xp: saldo.xp,
    diamonds: saldo.diamantes,
  };

  const progressPct = (profile.moduleProgress.current / profile.moduleProgress.total) * 100;

  const maisLinks: { label: string; icone: KwendiIconName; route: string }[] = [
    { label: t("profile.dicionario", "Dicionário"), icone: "lupa", route: "/dicionario" },
    { label: t("profile.caderno", "Caderno"), icone: "caderno", route: "/secao/caderno" },
    { label: t("profile.alfabeto", "Alfabeto"), icone: "livro", route: "/secao/alfabeto" },
  ];

  return (
    <motion.div
      className="app-shell app-shell--wide k-paper-grain relative"
      style={{ minHeight: "100dvh" }}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      {/* ---------- Compact bar (appears on scroll) ---------- */}
      <AnimatePresence>
        {scrolled && (
          <motion.div
            key="profile-compact-bar"
            className="fixed inset-x-0 top-0 z-40"
            initial={reduce ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: reduce ? 0 : 0.2, ease: "easeOut" }}
          >
            <div className="border-b border-k-line bg-k-paper/95 shadow-k-rest backdrop-blur">
              <div className="mx-auto flex w-full max-w-3xl items-center gap-2 px-4 py-1">
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-k-pill border-2 border-k-line-strong bg-k-sunken">
                  <img
                    src={avatarSrc}
                    alt={t("profile.avatar", "Avatar")}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="k-overline text-k-ink-subtle">{t("profile.tabPerfil", "Perfil")}</p>
                  <div className="flex min-w-0 items-center gap-2">
                    <p className="k-h3 truncate text-k-ink">{profile.username}</p>
                    {premium && (
                      <span
                        className="inline-flex shrink-0 items-center gap-1 rounded-k-pill bg-k-yellow-50 px-2 py-0.5 k-caption text-k-yellow-700"
                        title={t("profile.membroPremiumTitle", "Membro Premium (degustação)")}
                      >
                        <KwendiIcon name="coroa" className="h-4 w-4" />
                        {t("profile.premium", "Premium")}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={t("profile.partilhar", "Partilhar")}
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-k-pill text-k-ink-muted transition-colors hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-red-600"
                >
                  <Share2 className="h-5 w-5" strokeWidth={2.5} aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label={t("profile.definicoes", "Definições")}
                  onClick={() => navigate("/profile/definicoes")}
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-k-pill text-k-ink-muted transition-colors hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-red-600"
                >
                  <Settings className="h-5 w-5" strokeWidth={2.5} aria-hidden />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---------- Curved red header ---------- */}
      <header
        className="relative mx-auto w-full max-w-3xl bg-k-red-600 px-4 pb-16 pt-8 text-white"
        style={{
          borderBottomLeftRadius: "55% 35%",
          borderBottomRightRadius: "0 0",
          minHeight: 210,
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="k-overline text-white">{t("profile.tabPerfil", "Perfil")}</p>
            <div className="flex min-w-0 items-center gap-2">
              <h1 className="k-h1 truncate text-white">{profile.username}</h1>
              {premium && (
                <span
                  className="inline-flex shrink-0 items-center gap-1 rounded-k-pill bg-k-yellow-50 px-2 py-0.5 k-caption text-k-yellow-700"
                  title={t("profile.membroPremiumTitle", "Membro Premium (degustação)")}
                >
                  <KwendiIcon name="coroa" className="h-4 w-4" />
                  {t("profile.premium", "Premium")}
                </span>
              )}
            </div>
            <p className="k-caption text-white">
              {t("profile.membroDesde", "Membro desde")} {profile.memberSinceKey}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              aria-label={t("profile.partilhar", "Partilhar")}
              className="grid h-12 w-12 shrink-0 place-items-center rounded-k-pill text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-white"
            >
              <Share2 className="h-5 w-5" strokeWidth={2.5} aria-hidden />
            </button>
            <button
              type="button"
              aria-label={t("profile.definicoes", "Definições")}
              onClick={() => navigate("/profile/definicoes")}
              className="grid h-12 w-12 shrink-0 place-items-center rounded-k-pill text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-white"
            >
              <Settings className="h-5 w-5" strokeWidth={2.5} aria-hidden />
            </button>
          </div>
        </div>

        {/* Avatar floats at the bottom-right of the curve */}
        <div className="absolute -bottom-10 right-4">
          <div className="h-20 w-20 overflow-hidden rounded-k-pill border-4 border-k-paper bg-k-sunken shadow-k-raised">
            <img
              src={avatarSrc}
              alt={t("profile.avatar", "Avatar")}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </header>

      {/* ---------- Tabs ---------- */}
      <div className="mx-auto mt-14 w-full max-w-3xl px-4">
        <div className="flex items-center gap-2 border-b border-k-line">
          {([
            { id: "perfil", label: t("profile.tabPerfil", "Perfil") },
            { id: "comunidade", label: t("profile.tabComunidade", "Comunidade") },
          ] as { id: Tab; label: string }[]).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative min-h-12 px-3 text-sm font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700",
                  active ? "text-k-red-700" : "text-k-ink-muted hover:text-k-ink",
                )}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="profile-tab-underline"
                    transition={{ duration: reduce ? 0 : 0.2 }}
                    className="absolute inset-x-2 bottom-0 h-0.5 rounded-k-pill bg-k-red-600"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ---------- Tab content ---------- */}
      <div className="mx-auto mt-5 w-full max-w-3xl px-4 pb-32">
        {tab === "perfil" && (
          <div className="space-y-7">
            {/* Visão geral */}
            <section>
              <h2 className="k-h3 mb-3 text-k-ink">
                {t("profile.visaoGeral", "Visão geral")}
              </h2>
              <div className="grid grid-cols-3 gap-2">
                <StatCard
                  icon={
                    <KwendiIcon
                      name={premium || profile.streak > 0 ? "chamaAcesa" : "chamaApagada"}
                      className="h-6 w-6"
                    />
                  }
                  value={premium ? "∞" : profile.streak}
                  label={premium ? t("profile.chamaEterna", "Chama eterna") : t("profile.sequencia", "Sequência")}
                />
                <StatCard icon={<KwendiIcon name="raioxp" className="h-6 w-6" />} value={`${profile.xp} XP`} label={t("profile.experiencia", "Experiência")} />
                <StatCard icon={<img src={trofeu} alt="" className="h-8 w-8 object-contain" />} value={`${t("profile.nvPrefix", "Nv")} ${profile.level}`} label={t("profile.nivelLabel", "Nível")} />
              </div>
            </section>

            {/* Info */}
            <Card tone="flat" className="px-4">
              <InfoRow icon={<UserIcon className="h-4 w-4 text-k-ink-muted" strokeWidth={2.5} aria-hidden />} label={t("profile.nome", "Nome")} value={profile.username} />
              <InfoRow icon={<Diamond className="h-4 w-4" />} label={t("profile.diamantes", "Diamantes")} value={profile.diamonds.toLocaleString()} />
              <InfoRow icon={<KwendiIcon name="calendario" className="h-4 w-4" />} label={t("profile.membroDesde", "Membro desde")} value={profile.memberSinceKey} last />
            </Card>

            {/* Seguir / Seguindo */}
            <Card tone="flat" className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setAmigosOpen("seguidores")}
                  className="min-h-12 rounded-k-sm text-left focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
                >
                  <Counter value={profile.followers} label={t("profile.seguidores", "Seguidores")} />
                </button>
                <button
                  type="button"
                  onClick={() => setAmigosOpen("seguindo")}
                  className="min-h-12 rounded-k-sm text-left focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
                >
                  <Counter value={profile.following} label={t("profile.seguindo", "Seguindo")} />
                </button>
              </div>
              <Button onClick={() => setTab("comunidade")}>
                {t("profile.encontrar", "Encontrar amigos")}
              </Button>
            </Card>

            {/* Progresso */}
            <section>
              <h2 className="k-h3 mb-3 text-k-ink">{t("profile.progresso", "Progresso")}</h2>
              <Card tone="flat" className="p-4">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="k-body-sm font-extrabold text-k-ink">
                    {profile.moduleProgress.name}
                  </span>
                  <span className="k-caption text-k-ink-muted">
                    {profile.moduleProgress.current}/{profile.moduleProgress.total}
                  </span>
                </div>
                <ProgressBar
                  value={progressPct}
                  label={`${profile.moduleProgress.name}: ${profile.moduleProgress.current} de ${profile.moduleProgress.total}`}
                />
              </Card>
            </section>

            {/* Marcos */}
            <section>
              <h2 className="k-h3 mb-1 text-k-ink">{t("profile.marcos", "Marcos")}</h2>
              <p className="k-caption mb-3 text-k-ink-muted">
                {t("profile.marcosSub", "Patamares da tua jornada.")}
              </p>
              <div className="grid grid-cols-3 gap-3">
                {marcos.map((mk, i) => (
                  <div key={i} className="flex flex-col items-center gap-1">
                    <div
                      className={cn(
                        "grid h-16 w-16 place-items-center rounded-k-pill border-2",
                        mk.unlocked
                          ? "border-k-red-500 bg-k-red-50 text-k-red-700"
                          : "border-k-line bg-k-surface text-k-ink-subtle",
                      )}
                    >
                      {mk.unlocked ? (
                        mk.trophy ? (
                          <img
                            src={mk.trophy}
                            alt={mk.label}
                            className="h-12 w-12 object-contain"
                          />
                        ) : (
                          <img src={trofeu} alt={mk.label} className="h-12 w-12 object-contain" />
                        )
                      ) : mk.trophy ? (
                        <img
                          src={mk.trophy}
                          alt={mk.label}
                          className="h-12 w-12 object-contain opacity-30 grayscale"
                        />
                      ) : (
                        <Plus className="h-6 w-6" strokeWidth={2.5} aria-hidden />
                      )}
                    </div>
                    <span
                      className={cn(
                        "k-caption text-center leading-tight",
                        mk.unlocked ? "text-k-ink" : "text-k-ink-muted",
                      )}
                    >
                      {mk.label}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Conquistas */}
            <section>
              <div className="mb-3 flex items-end justify-between gap-3">
                <div>
                  <h2 className="k-h3 leading-tight text-k-ink">{t("profile.conquistas", "Conquistas")}</h2>
                  <p className="k-caption text-k-ink-muted">
                    {desbloqueadas.length} {t("profile.de", "de")} {totalConquistas} {t("profile.desbloqueadas", "desbloqueadas")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate("/missoes")}
                  className="inline-flex min-h-12 items-center gap-0.5 rounded-k-sm px-1 k-caption font-extrabold text-k-red-700 hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
                >
                  {t("profile.verTodas", "Ver todas")} <ChevronRight className="h-4 w-4" aria-hidden />
                </button>
              </div>

              {desbloqueadas.length === 0 ? (
                <div className="rounded-k-lg border-2 border-dashed border-k-line p-6 text-center">
                  <Lock className="mx-auto mb-2 h-6 w-6 text-k-ink-subtle" strokeWidth={2.5} aria-hidden />
                  <p className="k-body-sm font-extrabold text-k-ink">
                    {t("profile.semConquistas", "Ainda sem conquistas")}
                  </p>
                  <p className="k-caption mt-1 text-k-ink-muted">
                    {t("profile.semConquistasSub", "Desbloqueia a tua primeira em Missões → Conquistas.")}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-3">
                  {desbloqueadas.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setConquistaAberta(c)}
                      className="flex min-h-12 flex-col items-center gap-1 rounded-k-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
                    >
                      <BadgeStar cor={c.badge} className="h-14 w-14" />
                      <span className="k-caption line-clamp-2 text-center leading-tight text-k-ink">
                        {c.titulo}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Mais */}
            <section>
              <h2 className="k-h3 mb-3 text-k-ink">{t("profile.mais", "Mais")}</h2>
              <Card tone="flat" className="overflow-hidden divide-y divide-k-line">
                {maisLinks.map(({ label, icone, route }) => (
                  <button
                    key={route}
                    type="button"
                    onClick={() => navigate(route)}
                    className="flex min-h-12 w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-kfast hover:bg-k-paper focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-inset"
                  >
                    <KwendiIcon name={icone} className="h-5 w-5 shrink-0" />
                    <span className="k-body flex-1 font-extrabold text-k-ink">{label}</span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-k-ink-subtle" aria-hidden />
                  </button>
                ))}
              </Card>
            </section>
          </div>
        )}

        {tab === "comunidade" && (
          <CommunityFeed initialSubTab={routeState?.subTab === "ranking" ? "ranking" : undefined} />
        )}
      </div>

      <PublicProfileSheet
        userId={selectedProfileId}
        open={!!selectedProfileId}
        onOpenChange={(o) => { if (!o) setSelectedProfileId(null); }}
        seed={selectedProfileId ? amigos.find((a) => a.id === selectedProfileId) ?? undefined : undefined}
        onFriendshipChange={() => carregarAmigos()}
      />

      <BottomNav active="user" />

      <ConquistaModal
        conquista={conquistaAberta}
        onClose={() => setConquistaAberta(null)}
        onResgatar={(id) => {
          resgatarConquista(id);
          setConquistaAberta(null);
        }}
      />

      <Dialog open={!!amigosOpen} onOpenChange={(o) => { if (!o) setAmigosOpen(null); }}>
        <DialogContent className="max-w-sm rounded-k-lg">
          <DialogHeader>
            <DialogTitle className="k-h3 text-center">
              {amigosOpen === "seguidores"
                ? t("profile.seguidores", "Seguidores")
                : t("profile.seguindo", "Seguindo")}
            </DialogTitle>
          </DialogHeader>
          {amigos.length === 0 ? (
            <p className="k-body-sm py-8 text-center text-k-ink-muted">
              {t("profile.semAmigos", "Ainda sem amigos. Encontra pessoas na aba Comunidade → Ranking.")}
            </p>
          ) : (
            <div className="max-h-96 space-y-2 overflow-y-auto">
              {amigos.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setSelectedProfileId(a.id)}
                  aria-label={`Ver perfil de ${a.nome ?? "Kwendian"}`}
                  className="flex min-h-12 w-full items-center gap-3 rounded-k-md border border-k-line px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-k-red-500"
                >
                  {a.avatar_url ? (
                    <img src={a.avatar_url} alt="" className="h-9 w-9 rounded-k-pill object-cover" />
                  ) : (
                    <div className="grid h-9 w-9 place-items-center rounded-k-pill bg-k-red-600 text-sm font-extrabold text-white">
                      {(a.nome ?? "K")[0]?.toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="k-body-sm truncate font-extrabold text-k-ink">
                      {a.nome ?? "Kwendian"}
                    </div>
                    <div className="k-caption text-k-ink-muted">{a.xp} XP</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
};

/* ----- Small helpers ----- */

const StatCard = ({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: React.ReactNode;
  label: string;
}) => (
  <Card tone="flat" className="flex flex-col items-center p-3 text-center">
    <div className="mb-1">{icon}</div>
    <span className="k-h3 k-num leading-none text-k-ink">{value}</span>
    <span className="k-caption mt-1 text-k-ink-subtle">{label}</span>
  </Card>
);

const InfoRow = ({
  icon,
  label,
  value,
  last = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  last?: boolean;
}) => (
  <div
    className={cn(
      "flex items-center justify-between gap-3 py-3",
      !last && "border-b border-k-line",
    )}
  >
    <span className="flex min-w-0 items-center gap-2 k-body-sm text-k-ink-muted">
      {icon}
      {label}
    </span>
    <span className="k-body-sm text-right font-extrabold text-k-ink">{value}</span>
  </div>
);

const Counter = ({ value, label }: { value: number; label: string }) => (
  <div>
    <div className="k-h3 k-num leading-none text-k-ink">{value}</div>
    <div className="k-caption mt-1 text-k-ink-muted">{label}</div>
  </div>
);

export default ProfileScreen;
