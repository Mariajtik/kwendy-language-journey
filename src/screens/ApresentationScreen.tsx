/**
 * ApresentationScreen.tsx
 * ------------------------
 * Primeira abertura do app: a Kwendi apresenta a missão.
 *
 * - Vídeo `mountain.mp4` como fundo (self-hosted, em public/media).
 *   Em ecrãs largos (tablet deitado e desktop) o vídeo aparece num palco 9:16
 *   nítido, sobre uma cópia desfocada do próprio vídeo, para não ser esticado.
 * - Cinco slides com barra de progresso animada.
 * - Tocar no ecrã pausa/continua. Espaço e Enter fazem o mesmo no teclado.
 *   Setas ← → (e deslizar no ecrã táctil) mudam de slide. Esc pula.
 * - Último slide mostra o CTA "Vamos?" e segue para /features.
 * - Com `prefers-reduced-motion` não há auto-avanço nem vídeo a correr.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import RouteSeo from "@/components/seo/RouteSeo";
import { setFlag } from "@/lib/backend/prefsFlags";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Volume2, VolumeX, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Button } from "@/components/kwendi/Button";
import mountainAsset from "@/assets/mountain.mp4.asset.json";
import { KwendiAvatar } from "@/components/kwendi/KwendiAvatar";

type Slide = { bold?: string; text: string; nota?: string; autor?: string };
const SLIDES: Slide[] = [
  {
    bold: "Kalunga! Eu sou a Kwendi",
    text: "Vem comigo nesta viagem pela nossa língua.",
    nota: "Kalunga = Olá / Bem-vindo",
  },
  {
    text: "Tal como as montanhas e os rios de Angola, as nossas línguas guardam a nossa história mais profunda.",
  },
  {
    text: "Cada região tem fauna e flora únicas. É lindo, é majestoso — mas quando não cuidamos, entram em extinção.",
  },
  {
    text: "O mesmo acontece com as línguas: são a expressão mais perfeita da identidade cultural de um povo. «Línguas africanas são a base essencial para a descolonização da mente do africano.»",
    autor: "Alberto Graves Chacusanga",
  },
  {
    text: "Que ninguém poupe esforço! Angola precisa de ser igual a si mesma. Tenha orgulho da herança do seu povo.",
  },
];

/* Duração de cada slide (ms) */
const SLIDE_DURATION = 6500;
/* Largura mínima onde o vídeo passa para o palco 9:16 (64rem) */
const WIDE_QUERY = "(min-width: 64rem) and (orientation: landscape)";
const CONTROL_SELECTOR = "button, a, input, textarea, select, [contenteditable='true']";

const ApresentationScreen = () => {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion() ?? false;

  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(false);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [wide, setWide] = useState(false);
  const [anuncio, setAnuncio] = useState("");
  const [mascotMounted, setMascotMounted] = useState(false);
  useEffect(() => {
    setMascotMounted(true);
  }, []);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const ambientRef = useRef<HTMLVideoElement | null>(null);
  /* tempo que falta do slide atual, para a pausa não perder o progresso */
  const remainingRef = useRef(SLIDE_DURATION);
  const pointerStartRef = useRef<{ x: number; y: number; type: string } | null>(null);
  const suppressClickRef = useRef(false);
  const firstPauseEffect = useRef(true);

  const last = SLIDES.length - 1;

  const goNext = useCallback(() => {
    setIndex((i) => {
      if (i < last) return i + 1;
      setFinished(true);
      return i;
    });
  }, [last]);

  const goPrev = useCallback(() => {
    setFinished(false);
    setIndex((i) => (i > 0 ? i - 1 : 0));
  }, []);

  const handleSkip = useCallback(() => {
    setFlag("kwendi_seen_apresentation");
    navigate("/features", { replace: true });
  }, [navigate]);

  const togglePause = useCallback(() => {
    /* com menos movimento não há auto-avanço nem vídeo, logo não há pausa */
    if (reduceMotion) return;
    setPaused((p) => !p);
  }, [reduceMotion]);

  /* Ecrãs largos: palco 9:16 nítido em vez de vídeo esticado. */
  useEffect(() => {
    const mq = window.matchMedia(WIDE_QUERY);
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  /* Auto-avanço — para com reduced motion, separador escondido ou pausa. */
  useEffect(() => {
    remainingRef.current = SLIDE_DURATION;
  }, [index, finished]);

  useEffect(() => {
    if (reduceMotion || hidden || finished || paused) return;
    const startedAt = Date.now();
    const budget = remainingRef.current;
    const t = window.setTimeout(() => {
      remainingRef.current = SLIDE_DURATION;
      goNext();
    }, budget);
    return () => {
      window.clearTimeout(t);
      remainingRef.current = Math.max(0, budget - (Date.now() - startedAt));
    };
  }, [index, finished, hidden, reduceMotion, paused, goNext]);

  /* Vídeo: toca quando o ecrã está ativo; para na pausa ou com o separador escondido. */
  useEffect(() => {
    const v = videoRef.current;
    const amb = ambientRef.current;
    if (reduceMotion || paused || hidden) {
      v?.pause();
      amb?.pause();
      return;
    }
    v?.play().catch(() => undefined);
    amb?.play().catch(() => undefined);
  }, [paused, hidden, reduceMotion, wide]);

  /* Separa o ecrã quando o separador fica escondido. */
  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  /* Anúncio para leitores de ecrã quando a pausa muda. */
  useEffect(() => {
    if (firstPauseEffect.current) {
      firstPauseEffect.current = false;
      return;
    }
    setAnuncio(paused ? "Apresentação pausada" : "Apresentação retomada");
  }, [paused]);

  /* Teclado: Espaço/Enter pausa e continua, setas mudam, Esc pula. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement | null;
      const isControl = !!alvo?.closest(CONTROL_SELECTOR);
      if (e.key === "ArrowRight") goNext();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === " " || e.code === "Space" || e.key === "Enter") {
        if (isControl) return;
        e.preventDefault();
        togglePause();
      } else if (e.key === "Escape") handleSkip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goNext, goPrev, handleSkip, togglePause]);

  /* Toque: um toque pausa/continua; deslizar na horizontal muda de slide. */
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return;
    const alvo = e.target as HTMLElement | null;
    if (alvo?.closest(CONTROL_SELECTOR)) return;
    pointerStartRef.current = { x: e.clientX, y: e.clientY, type: e.pointerType };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start || start.type === "mouse") return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 350);
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const handleSceneClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    togglePause();
  };

  const handleGo = () => {
    setLoading(true);
    setTimeout(() => {
      setFlag("kwendi_seen_apresentation");
      navigate("/features", { replace: true });
    }, 600);
  };

  const current = SLIDES[index];
  const progressWidth = (i: number) =>
    i < index || finished ? "100%" : i === index ? undefined : "0%";
  const sceneClass = [
    "apresentation-scene",
    paused ? "is-paused" : "",
    hidden ? "is-hidden" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <RouteSeo
        title="Apresentação — Conheça a Kwendi"
        description="Conheça a Kwendi, a guia que vai apresentar Angola, a língua Umbundu e a cultura local numa jornada interativa gamificada."
        path="/apresentation"
      />
      <div
        className={sceneClass}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onClick={handleSceneClick}
      >
        {wide && (
          <video
            ref={ambientRef}
            src={mountainAsset.url}
            autoPlay={!reduceMotion}
            preload="auto"
            loop
            muted
            playsInline
            aria-hidden
            className="apresentation-video-ambient"
          />
        )}
        <div className="apresentation-shade" aria-hidden="true" />
        <video
          ref={videoRef}
          src={mountainAsset.url}
          autoPlay={!reduceMotion}
          preload="auto"
          loop
          muted={muted}
          playsInline
          aria-hidden
          className={wide ? "apresentation-video apresentation-video--stage" : "apresentation-video"}
        />

        <p className="sr-only" aria-live="polite">
          {anuncio}
        </p>

        <div className="apresentation-frame">
          <h1 className="sr-only">
            Apresentação do Kwendi: uma jornada pela língua Umbundu e cultura angolana
          </h1>

          {/* ---- Barra superior: progresso, contador, pausa, som, pular ---- */}
          <div className="apresentation-topbar">
            <div className="apresentation-progress" aria-hidden>
              {SLIDES.map((_, i) => (
                <div key={i} className="apresentation-progress-track">
                  <div
                    key={`${i}-${index}`}
                    className="apresentation-progress-fill"
                    style={{
                      width: progressWidth(i),
                      animation:
                        i === index && !finished && !reduceMotion
                          ? `k-slide-fill ${SLIDE_DURATION}ms linear forwards`
                          : undefined,
                    }}
                  />
                </div>
              ))}
            </div>
            <p className="apresentation-counter" aria-live="polite">
              {finished ? SLIDES.length : index + 1} de {SLIDES.length}
            </p>

            {!reduceMotion && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  togglePause();
                }}
                aria-label={paused ? "Continuar apresentação" : "Pausar apresentação"}
                className="apresentation-control apresentation-round focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-k-scrim"
              >
                {paused ? <Play className="h-5 w-5" aria-hidden /> : <Pause className="h-5 w-5" aria-hidden />}
              </button>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const v = videoRef.current;
                const next = !muted;
                setMuted(next);
                if (v) {
                  v.muted = next;
                  if (!next && !paused && !reduceMotion) v.play().catch(() => undefined);
                }
              }}
              aria-label={muted ? "Ativar som do vídeo" : "Desativar som do vídeo"}
              aria-pressed={!muted}
              className="apresentation-control apresentation-round focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-k-scrim"
            >
              {muted ? <VolumeX className="h-5 w-5" aria-hidden /> : <Volume2 className="h-5 w-5" aria-hidden />}
            </button>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                handleSkip();
              }}
              className="apresentation-control flex min-h-12 shrink-0 items-center rounded-k-pill px-4 k-overline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-k-scrim"
            >
              Pular
            </button>
          </div>

          {/* ---- Setas de navegação, nas bordas do ecrã ---- */}
          <button
            type="button"
            aria-label={index === 0 && !finished ? "Primeiro slide" : "Slide anterior"}
            disabled={index === 0 && !finished}
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            className="apresentation-nav apresentation-nav--prev"
          >
            <ChevronLeft className="h-6 w-6" strokeWidth={2.5} aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Slide seguinte"
            disabled={finished}
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            className="apresentation-nav apresentation-nav--next"
          >
            <ChevronRight className="h-6 w-6" strokeWidth={2.5} aria-hidden />
          </button>
          {!finished && !reduceMotion && (
            <div className="apresentation-keyhint" aria-hidden="true">
              <span className="apresentation-key">
                <kbd className="apresentation-kbd">Espaço</kbd> pausar
              </span>
              <span className="apresentation-key">
                <kbd className="apresentation-kbd">
                  <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden />
                </kbd>
                <kbd className="apresentation-kbd">
                  <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden />
                </kbd>
                mudar
              </span>
            </div>
          )}

          {paused && (
            <div className="apresentation-paused" aria-hidden="true">
              <span className="apresentation-paused-icon">
                <Play className="h-5 w-5" aria-hidden />
              </span>
              <span className="apresentation-paused-copy">
                <span className="k-overline">Pausado</span>
                <span className="k-caption">Toca para continuar</span>
              </span>
            </div>
          )}

          {/* ---- Mascote ---- */}
          <motion.div
            className="apresentation-mascot"
            style={{ originX: 0.5, originY: 1 }}
            initial={reduceMotion ? false : mascotMounted ? false : { opacity: 0, y: 26, scaleY: 0.92, scaleX: 1.06 }}
            animate={
              reduceMotion
                ? { opacity: 1, y: 0, scaleY: 1, scaleX: 1 }
                : {
                    opacity: 1,
                    y: [26, -14, 0, 0],
                    scaleY: [0.92, 1.08, 0.95, 1],
                    scaleX: [1.06, 0.96, 1.03, 1],
                  }
            }
            transition={
              reduceMotion
                ? { duration: 0 }
                : {
                    duration: 0.85,
                    times: [0, 0.38, 0.78, 1],
                    ease: [0.22, 1, 0.36, 1],
                    delay: 0.15,
                  }
            }
          >
            <KwendiAvatar speaking={!finished && !paused} waveOnMount />
          </motion.div>

          {/* ---- Zona inferior: texto do slide ou CTA final ---- */}
          <div className="apresentation-copy-wrap">
            <div className="apresentation-panel">
              <AnimatePresence mode="wait">
                {!finished ? (
                  <motion.div
                    key={`slide-${index}`}
                    initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: reduceMotion ? 0 : 0.4, ease: "easeOut" }}
                    aria-live="polite"
                  >
                    {current.bold && <p className="k-overline text-k-yellow-500">{current.bold}</p>}
                    <p className="k-body mt-1 text-k-surface">{current.text}</p>
                    {current.nota && (
                      <p className="k-caption mt-2 font-bold text-k-yellow-500">{current.nota}</p>
                    )}
                    {current.autor && (
                      <p className="k-caption mt-2 text-k-surface/80">— {current.autor}</p>
                    )}
                    {index === 0 && (
                      <p className="k-caption mt-3 text-k-surface/80">
                        {reduceMotion
                          ? "Usa as setas para mudar"
                          : "Toca para pausar · usa as setas para mudar"}
                      </p>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="cta"
                    initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.4 }}
                    className="pointer-events-auto"
                  >
                    <p className="k-h3 text-k-surface">Pronto para começar?</p>
                    <Button
                      type="button"
                      variant="green"
                      size="lg"
                      block
                      className="mt-3"
                      onClick={(event) => {
                        event.stopPropagation();
                        handleGo();
                      }}
                      loading={loading}
                    >
                      {loading ? "Vamos!" : "Vamos?"}
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ApresentationScreen;
