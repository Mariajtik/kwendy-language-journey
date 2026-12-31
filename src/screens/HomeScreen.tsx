/**
 * HomeScreen.tsx
 * ---------------
 * Home / lesson map for Kwendi.
 * Hierarchy: header metrics → continue card (current unit + one primary
 * action) → module list with the lesson path. Warm paper surface, no photo
 * background, one accent doing the work. All colours, sizes, radii and
 * shadows come from the Kwendi tokens (see DESIGN.md).
 */

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { getLegacyFlag } from "@/lib/backend/prefsFlags";
import { motion, useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import { Lock, Check, ChevronUp, Settings, ChevronRight } from "lucide-react";
import KwendiIcon from "@/components/icons/KwendiIcon";
import MissaoArte from "@/components/missoes/MissaoArte";
import trofeu from "@/assets/missoes/trofeu.png";
import defaultAvatar from "@/assets/avatar.jpg";
import BottomNav from "@/components/BottomNav";
import KwendiIaFloating from "@/components/KwendiIaFloating";
import FalaPersonagem from "@/components/personagens/FalaPersonagem";
import DiamanteNegro from "@/components/icons/DiamanteNegro";
import { useSaldo } from "@/hooks/useSaldo";
import { useProgresso } from "@/hooks/useProgresso";
import { useOfensiva } from "@/hooks/useOfensiva";
import { useMissoes } from "@/hooks/useMissoes";
import MinhaOfensivaSheet from "@/components/MinhaOfensivaSheet";
import { usePremium } from "@/contexts/PremiumContext";
import { useNivelamento } from "@/hooks/useNivelamento";
import { rotularUnidade } from "@/data/nivelamento";
import { PROVERBIOS } from "@/data/proverbios";
import { useAuth } from "@/contexts/AuthContext";
import { useAcessibilidade } from "@/contexts/AcessibilidadeContext";
import { supabase } from "@/integrations/supabase/client";
import { CURRICULO, type Modulo, type Unidade } from "@/data/curriculo";
import UnidadeCardFechado from "@/components/UnidadeCardFechado";
import { Button } from "@/components/kwendi/Button";
import { Card } from "@/components/kwendi/Card";
import { ProgressBar } from "@/components/kwendi/ProgressBar";
import { StatPill } from "@/components/kwendi/StatPill";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

/* ---- Inline art for the header ---- */

/** Treasure chest, drawn in the same 1.4 stroke language as the app icons. */
const Chest = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden>
    <path
      d="M3 10c0-3 4-5 9-5s9 2 9 5v1H3v-1z"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <rect x="3" y="11" width="18" height="9" rx="1.5" fill="currentColor" stroke="currentColor" strokeWidth="1.4" />
    <rect x="3" y="13.5" width="18" height="1.2" fill="hsl(var(--k-yellow-500))" />
    <rect x="10.5" y="10.5" width="3" height="4" rx="0.4" fill="hsl(var(--k-yellow-500))" />
  </svg>
);

const Campfire = ({ ativo }: { ativo: boolean }) => (
  <KwendiIcon name={ativo ? "chamaAcesa" : "chamaApagada"} className="h-6 w-6" />
);

type ActiveSec = { id: string; titulo: string; numero: number; isBau: boolean };

const OFFSETS = [0, 56, -56, -32, 32, -24, 48];

type ZigZagProps = {
  unidade: Unidade;
  visualizacao?: boolean;
  statusSeccaoNa: (unidade: Unidade, secId: string) => "bloqueada" | "ativa" | "concluida";
  onAbrir: (unidade: Unidade, secId: string, titulo: string, numero: number, isBau: boolean) => void;
  reduceMotion: boolean;
};

/**
 * Lesson path: a curved trail joins each lesson node to the next one.
 * Node positions come from the live layout, so the trail follows the
 * zig-zag offsets and stays connected on every screen width.
 */
const CaminhoZigZag = ({ unidade, visualizacao = false, statusSeccaoNa, onAbrir, reduceMotion }: ZigZagProps) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [coords, setCoords] = useState<Array<{ x: number; y: number }>>([]);

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const calcular = () => {
      const inner = wrap.querySelector<HTMLElement>("[data-trail-inner]");
      const rows = Array.from(wrap.querySelectorAll<HTMLElement>("[data-trail-row]"));
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      setBox((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
      if (!inner || rows.length === 0) {
        setCoords((prev) => (prev.length === 0 ? prev : []));
        return;
      }
      const next = rows.map((row, idx) => ({
        x: w / 2 + OFFSETS[idx % OFFSETS.length],
        y: row.offsetTop + row.offsetHeight / 2,
      }));
      setCoords((prev) =>
        prev.length === next.length && prev.every((p, i) => p.x === next[i].x && p.y === next[i].y) ? prev : next,
      );
    };
    calcular();
    const ro = new ResizeObserver(calcular);
    ro.observe(wrap);
    window.addEventListener("resize", calcular);
    const t = window.setTimeout(calcular, 350);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", calcular);
      window.clearTimeout(t);
    };
  }, [unidade.seccoes.length]);

  /* Kwendi guides the current unit; Avó Suzana waits by the chest; Kiame marks a culture checkpoint every four lessons. */
  const totalSeccoes = unidade.seccoes.length;
  const concluidas = unidade.seccoes.filter(
    (s) => !visualizacao && statusSeccaoNa(unidade, s.id) === "concluida",
  ).length;
  const restantes = totalSeccoes - concluidas;
  const falaKwendi =
    restantes <= 0
      ? "Concluíste a unidade! Que orgulho."
      : restantes === 1
        ? "Quase lá! Falta só uma lição."
        : concluidas > 0
          ? "Já vais a meio. Continua, vais bem!"
          : "Kalunga! Vem comigo. Hoje começamos esta unidade.";

  const segmentos = coords.slice(0, -1).map((a, i) => {
    const b = coords[i + 1];
    const midY = a.y + (b.y - a.y) * 0.5;
    const concluida = !visualizacao && statusSeccaoNa(unidade, unidade.seccoes[i].id) === "concluida";
    return {
      d: `M ${a.x} ${a.y} C ${a.x} ${midY}, ${b.x} ${midY}, ${b.x} ${b.y}`,
      concluida,
    };
  });

  return (
    <div ref={wrapRef} className="relative mx-auto mt-4 w-full max-w-[21rem]">
      {box.w > 0 && box.h > 0 && segmentos.length > 0 && (
        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0 overflow-visible"
          width={box.w}
          height={box.h}
          viewBox={`0 0 ${box.w} ${box.h}`}
          fill="none"
        >
          {segmentos.map((seg, i) => (
            <g key={i}>
              <path d={seg.d} stroke="hsl(var(--k-line-strong))" strokeWidth={5} strokeLinecap="round" />
              {seg.concluida && (
                <path d={seg.d} stroke="hsl(var(--k-green-500))" strokeWidth={5} strokeLinecap="round" />
              )}
            </g>
          ))}
        </svg>
      )}
      <div data-trail-inner className="relative z-10 flex flex-col items-center gap-8 pb-2 pt-10">
        {!visualizacao && (
          <FalaPersonagem
            personagem="kwendi"
            corRotulo="text-k-red-700"
            fala={falaKwendi}
            tamanho="md"
            className="w-full max-w-[19rem] pb-4"
          />
        )}
        {unidade.seccoes.map((sec, idx) => {
          const status = visualizacao ? "bloqueada" : statusSeccaoNa(unidade, sec.id);
          const isActive = status === "ativa";
          const isDone = status === "concluida";
          const isChest = sec.tipo === "bau";
          const numero = idx + 1;
          const offset = OFFSETS[idx % OFFSETS.length];

          return (
            <Fragment key={sec.id}>
            {!visualizacao && sec.tipo === "bau" && (
              <FalaPersonagem
                personagem="suzana"
                lado="direita"
                tamanho="sm"
                blinkDelay={1.9}
                fala="O baú desta unidade guarda o tesouro. Chega até ele!"
                className="w-full max-w-[19rem] pb-4"
              />
            )}
            <div
              data-trail-row
              className="relative"
              style={{ transform: `translateX(${offset}px)` }}
            >
              {isActive && (
                <div className="absolute -top-10 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-k-sm border border-k-line bg-k-surface px-2.5 py-1 shadow-k-rest">
                  <span className="k-overline k-float inline-block text-k-red-700">Começar</span>
                  <span
                    aria-hidden
                    className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-b border-r border-k-line bg-k-surface"
                  />
                </div>
              )}

              <motion.button
                type="button"
                onClick={() =>
                  visualizacao ? undefined : onAbrir(unidade, sec.id, sec.titulo, numero, isChest)
                }
                disabled={visualizacao}
                initial={reduceMotion ? false : { opacity: 0, scale: 0.82 }}
                animate={{ opacity: 1, scale: 1 }}
                whileTap={reduceMotion ? undefined : { scale: 0.94 }}
                transition={{ duration: reduceMotion ? 0 : 0.32, delay: reduceMotion ? 0 : idx * 0.05, ease: [0.2, 0, 0, 1] }}
                aria-label={`Lição ${numero}: ${sec.titulo} — ${
                  isDone ? "concluída" : isActive ? "disponível" : "bloqueada"
                }`}
                aria-current={isActive ? "step" : undefined}
                className={`relative z-10 grid h-[4.5rem] w-[4.5rem] place-items-center rounded-k-pill border-2 transition-transform duration-kfast ease-[var(--k-ease-standard)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper sm:h-20 sm:w-20 ${
                  isActive
                    ? "border-k-red-500 bg-k-red-600 text-white shadow-[0_6px_0_hsl(var(--k-red-700))] active:translate-y-1 active:shadow-none"
                    : isDone
                      ? "border-k-green-700 bg-k-green-500 text-k-green-800 shadow-[0_6px_0_hsl(var(--k-green-700))] active:translate-y-1 active:shadow-none"
                      : "border-k-line bg-k-sunken text-k-ink-subtle shadow-[0_6px_0_hsl(var(--k-line-strong))]"
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden
                    className="k-ring-pulse absolute -inset-1.5 -z-10 rounded-k-pill border-2 border-k-red-500/40"
                  />
                )}
                {isChest ? (
                  <Chest className="h-9 w-9" />
                ) : isDone ? (
                  <Check className="h-8 w-8" strokeWidth={4} aria-hidden />
                ) : isActive ? (
                  <span className="k-h2">{numero}</span>
                ) : (
                  <Lock className="h-6 w-6" strokeWidth={3} aria-hidden />
                )}
              </motion.button>
            </div>
            {(idx + 1) % 4 === 0 && !visualizacao && (() => {
              const checkpoint = (idx + 1) / 4;
              const proverbio = PROVERBIOS[(checkpoint - 1) % PROVERBIOS.length];
              return (
                <FalaPersonagem
                  personagem="kiame"
                  corRotulo="text-k-yellow-700"
                  lado={checkpoint % 2 === 1 ? "direita" : "esquerda"}
                  tamanho="sm"
                  blinkDelay={1.4}
                  fala={
                    <>
                      <span className="block font-extrabold text-k-ink">«{proverbio.umbundu}»</span>
                      <span className="mt-0.5 block k-caption text-k-ink-muted">{proverbio.traducao}</span>
                    </>
                  }
                  className="w-full max-w-[19rem] pb-4"
                />
              );
            })()}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
};

const HomeScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { saldo } = useSaldo();
  const { estado: ofensivaEstado } = useOfensiva();
  const missoes = useMissoes();
  const { unidadeAtualInfo, statusSeccaoNa, completarAteUnidade } = useProgresso();
  const { estado: niv, consumirPopup } = useNivelamento();
  const { ativo: premium } = usePremium();
  const { user } = useAuth();
  const { temaEscuro } = useAcessibilidade();
  const reduceMotion = useReducedMotion() ?? false;
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const [lockedOpen, setLockedOpen] = useState(false);
  const [semVidasOpen, setSemVidasOpen] = useState(false);
  const [startOpen, setStartOpen] = useState(false);
  const [activeLesson, setActiveLesson] = useState<ActiveSec | null>(null);
  const [expandedUnidades, setExpandedUnidades] = useState<Set<string>>(new Set());
  const [nivelamentoOpen, setNivelamentoOpen] = useState(false);
  const [ofensivaOpen, setOfensivaOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      setAvatarUrl(null);
      return;
    }
    const meta = (user.user_metadata ?? {}) as Record<string, any>;
    const metaAvatar = meta.avatar_url || meta.picture || null;
    if (metaAvatar) setAvatarUrl(metaAvatar);
    let cancelled = false;
    (async () => {
      const { data } = await supabase.from("profiles").select("avatar_url").eq("id", user.id).maybeSingle();
      if (!cancelled && data?.avatar_url) setAvatarUrl(data.avatar_url);
    })();
    return () => {
      cancelled = true;
    };
  }, [user, user?.user_metadata?.avatar_url]);

  const avatarSrc = avatarUrl || defaultAvatar;
  const atual = unidadeAtualInfo();
  const vidasReais = ofensivaEstado.carregado ? ofensivaEstado.vidas : saldo.vidas;
  const totalVidas = vidasReais + saldo.vidasExtra;
  const semVidas = !premium && totalVidas <= 0;
  const ofensivaValor = ofensivaEstado.ofensiva;
  const chamaAcesa = premium || ofensivaEstado.chamaAcesa;
  const semOfensiva = !premium && !chamaAcesa;

  /* Pop-up after level placement: elder or placed unit. Runs once. */
  useEffect(() => {
    if (niv.popupPendente === "posicionado" && niv.unidadeSugerida) {
      completarAteUnidade(niv.unidadeSugerida);
    }
    if (niv.popupPendente) setNivelamentoOpen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [niv.popupPendente]);

  const fecharNivelamentoPopup = () => {
    setNivelamentoOpen(false);
    consumirPopup();
  };

  /* Welcome toast when a beginner arrives from onboarding. */
  useEffect(() => {
    const state = location.state as { welcome?: boolean; username?: string } | null;
    if (state?.welcome) {
      const nome = state.username?.trim();
      toast.success(
        nome ? `Bem-vindo(a), ${nome}! Vamos começar do início.` : "Bem-vindo(a) ao Kwendi! Vamos começar do início.",
        { duration: 4000 },
      );
      window.history.replaceState({}, "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleExpandida = (id: string) =>
    setExpandedUnidades((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  /** Opening a lesson always goes through the same checks. */
  const abrirSeccao = (unidade: Unidade, secId: string, titulo: string, numero: number, isBau: boolean) => {
    setActiveLesson({ id: secId, titulo, numero, isBau });
    if (statusSeccaoNa(unidade, secId) === "bloqueada") setLockedOpen(true);
    else if (semVidas) setSemVidasOpen(true);
    else setStartOpen(true);
  };

  /* Current unit progress, expressed as text so it is never colour-only. */
  const seccoesAtuais = atual.unidade.seccoes;
  const concluidasAtuais = seccoesAtuais.filter(
    (s) => statusSeccaoNa(atual.unidade, s.id) === "concluida",
  ).length;
  const totalAtuais = seccoesAtuais.length;
  const pctAtuais = totalAtuais ? (concluidasAtuais / totalAtuais) * 100 : 0;
  const seccaoAtiva =
    seccoesAtuais.find((s) => statusSeccaoNa(atual.unidade, s.id) === "ativa") ?? seccoesAtuais[0];
  const etiquetaCta =
    concluidasAtuais === 0 ? "Começar lição" : concluidasAtuais === totalAtuais ? "Rever unidade" : "Continuar";

  const renderZigZag = (unidade: Unidade, visualizacao = false) => (
    <CaminhoZigZag
      unidade={unidade}
      visualizacao={visualizacao}
      statusSeccaoNa={statusSeccaoNa}
      onAbrir={abrirSeccao}
      reduceMotion={reduceMotion}
    />
  );

  const diariasConcluidas = missoes.diarias.filter((mi) => mi.concluida).length;

  /** Heading above a previewed unit: module colour as a thin accent only. */
  const renderUnidadeExpandida = (modulo: Modulo, unidade: Unidade) => (
    <div className="rounded-k-lg border border-k-line bg-k-surface px-4 py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="k-overline flex items-center gap-1.5 text-k-ink-subtle">
            <span
              aria-hidden
              className="inline-block h-2 w-2 rounded-k-pill"
              style={{ background: `hsl(${modulo.cor})` }}
            />
            Módulo {modulo.numero} · Unidade {unidade.numero}
          </p>
          <h2 className="k-h3 mt-1 text-k-ink">{unidade.titulo}</h2>
          <p className="k-body-sm mt-1 text-k-ink-muted">
            Pré-visualização — conclui as anteriores para desbloquear.
          </p>        </div>
        <button
          type="button"
          onClick={() => toggleExpandida(unidade.id)}
          aria-label={`Fechar ${unidade.titulo}`}
          className="grid h-12 w-12 flex-shrink-0 place-items-center rounded-k-md border border-k-line bg-k-paper text-k-ink transition-colors duration-kfast hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
        >
          <ChevronUp className="h-5 w-5" strokeWidth={3} aria-hidden />
        </button>
      </div>
    </div>
  );

  return (
    <motion.div
      className={`${temaEscuro ? "k-night-page " : ""}k-paper-grain app-shell app-shell--wide relative min-h-[100dvh]`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* ---- HEADER ---- */}
      <header className="sticky top-0 z-20 border-b border-k-line bg-k-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-1 px-4 py-2.5 lg:px-6">
          <button
            type="button"
            onClick={() => navigate("/profile")}
            aria-label="Abrir o teu perfil"
            className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-k-pill border-2 border-k-line bg-k-sunken transition-colors duration-kfast hover:border-k-line-strong focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
          >
            <img src={avatarSrc} alt="" className="h-full w-full object-cover" />
          </button>

          <div className="flex flex-1 items-center justify-end gap-1.5">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.3, ease: "easeOut" }}
              className="flex items-center divide-x divide-k-line rounded-k-pill border border-k-line bg-k-surface"
            >
              <StatPill
                icon={<Campfire ativo={!semOfensiva} />}
                value={premium ? "∞" : ofensivaValor}
                label={`Ofensiva: ${premium ? "ilimitada" : `${ofensivaValor} dias`}. Ver detalhes`}
                onClick={() => setOfensivaOpen(true)}
                loading={!ofensivaEstado.carregado}
                className="px-2"
              />
              <StatPill
                icon={<DiamanteNegro className="h-6 w-6" />}
                value={saldo.diamantes.toLocaleString()}
                label={`Diamantes: ${saldo.diamantes}. Abrir a loja`}
                onClick={() => navigate("/loja")}
                className="px-2"
              />
              <StatPill
                icon={<KwendiIcon name="coracao" className="h-5 w-5" />}
                value={premium ? "∞" : totalVidas}
                label={`Vidas: ${premium ? "ilimitadas" : totalVidas}`}
                tone="red"
                dimmed={semVidas}
                className="px-2"
              />
            </motion.div>
            <button
              type="button"
              onClick={() => {
                const seen = getLegacyFlag("kwendi_seen_fronteiras_intro");
                navigate(seen ? "/para-alem-fronteiras" : "/fronteiras-intro");
              }}
              aria-label="Jogar Para Além de Fronteiras"
              className="grid h-12 w-12 flex-shrink-0 place-items-center rounded-k-md border border-k-line bg-k-surface text-k-ink-muted transition-colors duration-kfast hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
            >
              <KwendiIcon name="globo" className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* ---- SCROLLABLE CONTENT ---- */}
      <div className="relative mx-auto w-full max-w-6xl px-4 pb-32 pt-3 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-8 lg:px-6 lg:pt-5">
        <div className="min-w-0">
        {/* Continue card: slim banner so the lesson path starts higher on phones. */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.2, 0, 0, 1] }}
        >
        <Card tone="flat" className="p-3 sm:p-4">
          <p className="k-overline flex items-center gap-1.5 text-k-ink-subtle">
            <span
              aria-hidden
              className="inline-block h-2 w-2 shrink-0 rounded-k-pill"
              style={{ background: `hsl(${atual.modulo.cor})` }}
            />
            Módulo {atual.modulo.numero} · Unidade {atual.unidade.numero}
          </p>
          <div className="mt-0.5 flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <h1 className="k-h3 sm:k-h2 text-k-ink leading-tight">{atual.unidade.titulo}</h1>
              <ProgressBar
                value={pctAtuais}
                label={`${concluidasAtuais} de ${totalAtuais} lições concluídas nesta unidade`}
                className="mt-2"
              />
              <p className="k-caption mt-1 text-k-ink-muted">
                {concluidasAtuais} de {totalAtuais} lições
              </p>
            </div>
            <Button
              size="md"
              className="shrink-0"
              onClick={() =>
                seccaoAtiva &&
                abrirSeccao(
                  atual.unidade,
                  seccaoAtiva.id,
                  seccaoAtiva.titulo,
                  seccoesAtuais.indexOf(seccaoAtiva) + 1,
                  seccaoAtiva.tipo === "bau",
                )
              }
            >
              {etiquetaCta}
            </Button>
          </div>
        </Card>
        </motion.div>

        {/* Full curriculum: open path for the current unit, cards for the rest. */}
        {CURRICULO.map((mod, mi) => (
          <section key={mod.id} className="mt-10">
            <div className="mb-3 flex items-center gap-2">
              <h2 className="k-overline flex-shrink-0 text-k-ink-subtle">Módulo {mod.numero}</h2>
              <span aria-hidden className="h-px flex-1 bg-k-line" />
              <span className="k-caption flex-shrink-0 text-k-ink-muted">
                {mod.unidades.length} {mod.unidades.length === 1 ? "unidade" : "unidades"}
              </span>
            </div>

            {mod.unidades.map((u) => {
              if (u.id === atual.unidade.id) {
                /* The continue card above already names this unit. */
                return (
                  <div key={u.id} className="mt-6 mb-6">
                    {renderZigZag(u)}
                  </div>
                );
              }
              if (expandedUnidades.has(u.id)) {
                return (
                  <div key={u.id} className="mb-6">
                    {renderUnidadeExpandida(mod, u)}
                    {renderZigZag(u, true)}
                  </div>
                );
              }
              return (
                <UnidadeCardFechado key={u.id} modulo={mod} unidade={u} expandida={false} onToggle={toggleExpandida} />
              );
            })}
          </section>
        ))}
        </div>

        {/* Desktop sidebar: daily summary beside the path. Hidden on small screens. */}
        <aside className="hidden lg:block lg:sticky lg:top-[5.25rem] space-y-4" aria-label="Resumo diário">
          <Card tone="flat" className="p-4">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-k-pill border-2 border-k-yellow-500 bg-k-yellow-50">
                <Campfire ativo={!semOfensiva} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="k-overline text-k-ink-subtle">Ofensiva</p>
                <p className="k-h3 text-k-ink leading-tight">
                  {premium ? "Ilimitada" : `${ofensivaValor} ${ofensivaValor === 1 ? "dia" : "dias"}`}
                </p>
              </div>
            </div>
            <p className="k-caption mt-2 text-k-ink-muted">
              {chamaAcesa
                ? "A chama está acesa. Faz uma lição hoje."
                : "A chama está apagada. Faz uma lição para a acender."}
            </p>
            <Button variant="secondary" size="md" block className="mt-3" onClick={() => setOfensivaOpen(true)}>
              Ver ofensiva
            </Button>
          </Card>

          <Card tone="flat" className="p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="k-overline flex items-center gap-1.5 text-k-ink-subtle">
                <KwendiIcon name="pergaminho" className="h-4 w-4" /> Missões diárias
              </h2>
              <span className="k-caption text-k-ink-muted">
                {diariasConcluidas}/{missoes.diarias.length}
              </span>
            </div>
            <ul className="mt-3 space-y-3">
              {missoes.diarias.slice(0, 3).map((mi) => {
                const pct = Math.min(100, (mi.progresso / mi.meta) * 100);
                return (
                  <li key={mi.id}>
                    <div className="flex items-start gap-2.5">
                      <span
                        aria-hidden
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-k-sm border border-k-line bg-k-paper"
                        style={{ color: `hsl(${mi.cor})` }}
                      >
                        <MissaoArte id={mi.id} acao={mi.acao} className="h-6 w-6" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="k-caption font-bold leading-snug text-k-ink">{mi.titulo}</p>
                        <ProgressBar
                          value={pct}
                          tone="green"
                          label={`${mi.titulo}: ${mi.progresso} de ${mi.meta}`}
                          className="mt-1.5"
                        />
                      </div>
                      <span className="k-num k-caption shrink-0 text-k-ink-muted">
                        {mi.progresso}/{mi.meta}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
            <Button variant="secondary" size="md" block className="mt-3" onClick={() => navigate("/missoes")}>
              Ver todas as missões
            </Button>
          </Card>

          <Card tone="flat" className="p-4">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-k-md border-2 border-k-line bg-k-yellow-50 text-k-yellow-700">
                <img src={trofeu} alt="" className="h-8 w-8 object-contain" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="k-overline text-k-ink-subtle">Comunidade</p>
                <p className="k-h3 text-k-ink leading-tight">Ranking</p>
              </div>
            </div>
            <p className="k-caption mt-2 text-k-ink-muted">
              Vê a tua posição entre outros estudantes.
            </p>
            <Button
              variant="secondary"
              size="md"
              block
              className="mt-3"
              onClick={() => navigate("/profile", { state: { tab: "comunidade", subTab: "ranking" } })}
            >
              Abrir ranking <ChevronRight className="h-4 w-4" aria-hidden />
            </Button>
          </Card>
        </aside>
      </div>

      {/* ---- BOTTOM NAV ---- */}
      <BottomNav active="home" />

      {/* ---- Kwendi IA flutuante (beta) ---- */}
      <KwendiIaFloating />

      {/* ---- Locked lesson dialog ---- */}
      <Dialog open={lockedOpen} onOpenChange={setLockedOpen}>
        <DialogContent className="max-w-xs rounded-k-lg text-center">
          <DialogHeader>
            <div className="mx-auto mb-1 grid h-14 w-14 place-items-center rounded-k-pill bg-k-sunken">
              <Lock className="h-6 w-6 text-k-ink-muted" strokeWidth={2.5} aria-hidden />
            </div>
            <DialogTitle className="text-center k-h3">Lição bloqueada</DialogTitle>
            <DialogDescription className="text-center k-body-sm text-k-ink-muted">
              Conclui a lição anterior para desbloquear esta.
            </DialogDescription>
          </DialogHeader>
          <Button variant="secondary" block className="mt-2" onClick={() => setLockedOpen(false)}>
            Entendi
          </Button>
        </DialogContent>
      </Dialog>

      {/* ---- No-lives dialog ---- */}
      <Dialog open={semVidasOpen} onOpenChange={setSemVidasOpen}>
        <DialogContent className="max-w-xs rounded-k-lg text-center">
          <DialogHeader>
            <div className="mx-auto mb-1 grid h-14 w-14 place-items-center rounded-k-pill bg-k-sunken">
              <KwendiIcon name="coracao" className="h-6 w-6 opacity-45 grayscale" />
            </div>
            <DialogTitle className="text-center k-h3">Sem vidas</DialogTitle>
            <DialogDescription className="text-center k-body-sm text-k-ink-muted">
              Ficaste sem vidas. Visita a Loja para comprar mais ou aguarda a recuperação.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2 flex flex-col gap-2">
            <Button
              block
              onClick={() => {
                setSemVidasOpen(false);
                navigate("/loja");
              }}
            >
              Ir à Loja
            </Button>
            <Button variant="secondary" block onClick={() => setSemVidasOpen(false)}>
              Fechar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ---- Start lesson dialog ---- */}
      <Dialog open={startOpen} onOpenChange={setStartOpen}>
        <DialogContent className="max-w-xs overflow-hidden rounded-k-lg p-0">
          <div className="bg-k-red-600 px-5 py-2">
            <p className="k-overline text-white">Lição {activeLesson?.numero}</p>
          </div>
          <div className="p-5 text-center">
            <h2 className="k-h3 text-k-ink">{activeLesson?.titulo}</h2>
            <p className="k-caption mt-2 text-k-yellow-700">+10 XP</p>
            <Button
              block
              className="mt-4"
              onClick={() => {
                setStartOpen(false);
                if (activeLesson) navigate(`/lesson/${activeLesson.id}`);
              }}
            >
              Começar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ---- Level placement pop-up ---- */}
      <Dialog open={nivelamentoOpen} onOpenChange={(o) => { if (!o) fecharNivelamentoPopup(); }}>
        <DialogContent className="max-w-sm rounded-k-lg text-center">
          <DialogHeader>
            <div
              className={`mx-auto mb-1 grid h-14 w-14 place-items-center rounded-k-pill ${
                niv.ancao ? "bg-k-yellow-500" : "bg-k-red-600"
              }`}
            >
              {niv.ancao ? (
                <KwendiIcon name="coroa" className="h-7 w-7" />
              ) : (
                <Settings className="h-6 w-6 text-white" strokeWidth={2.5} aria-hidden />
              )}
            </div>
            <DialogTitle className="text-center k-h3">
              {niv.ancao ? "Ancião desbloqueado!" : "Vamos começar aqui"}
            </DialogTitle>
            <DialogDescription className="whitespace-pre-line text-center k-body-sm text-k-ink-muted">
              {niv.ancao
                ? "Você é um ancião, por acaso? Executou uma proeza de poucos!\n\nInfelizmente os outros módulos ainda não foram desenvolvidos, mas por favor continue a usar a nossa app, pratique e nos ajude! Recomendamos começar pelo início, ao seu critério."
                : niv.unidadeSugerida
                ? `Com base no teu teste, começamos em ${rotularUnidade(niv.unidadeSugerida)}. As unidades anteriores ficam desbloqueadas para revisão.`
                : "Bom desempenho — vamos começar pelo início do Módulo 1."}
            </DialogDescription>
          </DialogHeader>
          {niv.ancao && (
            <div className="mt-2 rounded-k-md bg-k-yellow-50 p-3 k-body-sm text-k-yellow-800">
              +500 diamantes · +250 XP · Marco “Ancião”
            </div>
          )}
          <Button block className="mt-3" onClick={fecharNivelamentoPopup}>
            Continuar
          </Button>
        </DialogContent>
      </Dialog>

      <MinhaOfensivaSheet
        aberto={ofensivaOpen}
        onFechar={() => setOfensivaOpen(false)}
        ofensiva={ofensivaValor}
        chamaAcesa={chamaAcesa}
        chamasCongeladas={ofensivaEstado.chamasCongeladas}
      />
    </motion.div>
  );
};

export default HomeScreen;
