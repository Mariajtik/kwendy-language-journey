/**
 * ApresentationScreen.tsx
 * ------------------------
 * Primeira abertura do app: a Kwendi apresenta a missão.
 *
 * - Vídeo `mountain.mp4` como fundo (self-hosted, em public/media).
 * - Cinco slides com barra de progresso animada.
 * - Toque: lado direito avança, lado esquerdo volta. Teclado: ← → Esc.
 * - Último slide mostra o CTA "Vamos?" e segue para /features.
 * - Com `prefers-reduced-motion` não há auto-avanço nem vídeo a correr.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import RouteSeo from "@/components/seo/RouteSeo";
import { setFlag } from "@/lib/backend/prefsFlags";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Volume2, VolumeX, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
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

const ApresentationScreen = () => {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion() ?? false;

  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(false);
  const [muted, setMuted] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [mascotMounted, setMascotMounted] = useState(false);
  useEffect(() => {
    setMascotMounted(true);
  }, []);
  const videoRef = useRef<HTMLVideoElement | null>(null);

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

  /* Auto-avanço — parado com reduced motion ou com o separador escondido. */
  useEffect(() => {
    if (reduceMotion || hidden || finished) return;
    const t = setTimeout(goNext, SLIDE_DURATION);
    return () => clearTimeout(t);
  }, [index, finished, hidden, reduceMotion, goNext]);

  /* Pausa o vídeo quando o separador fica escondido. */
  useEffect(() => {
    const onVisibility = () => {
      const isHidden = document.hidden;
      setHidden(isHidden);
      if (isHidden) videoRef.current?.pause();
      else videoRef.current?.play().catch(() => undefined);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    videoRef.current?.play().catch(() => undefined);
  }, [reduceMotion]);

  /* Teclado: setas avançam/voltam, Esc pula. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goNext();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === " " || e.code === "Space") {
        const alvo = e.target as HTMLElement | null;
        if (alvo?.closest("button, a, input, textarea, select, [contenteditable='true']")) return;
        e.preventDefault();
        goNext();
      } else if (e.key === "Escape") handleSkip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goNext, goPrev, handleSkip]);

  const handleTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const side: "L" | "R" = e.clientX - rect.left < rect.width / 2 ? "L" : "R";
    videoRef.current?.play().catch(() => undefined);
    if (side === "R") goNext();
    else goPrev();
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

  return (
    <>
      <RouteSeo
        title="Apresentação — Conheça a Kwendi"
        description="Conheça a Kwendi, a guia que vai apresentar Angola, a língua Umbundu e a cultura local numa jornada interativa gamificada."
        path="/apresentation"
      />
      <div
        className="apresentation-scene"
        onPointerDown={() => videoRef.current?.play().catch(() => undefined)}
        onClick={handleTap}
      >
        <video
          ref={videoRef}
          src={mountainAsset.url}
          autoPlay={!reduceMotion}
          preload="auto"
          loop
          muted={muted}
          playsInline
          aria-hidden
          className="apresentation-video"
        />
        <div className="apresentation-shade" aria-hidden="true" />

        <div className="apresentation-frame">
          <h1 className="sr-only">
            Apresentação do Kwendi: uma jornada pela língua Umbundu e cultura angolana
          </h1>

          {/* ---- Barra superior: progresso, contador, pular ---- */}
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
                        i === index && !finished && !reduceMotion && !hidden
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

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const v = videoRef.current;
                const next = !muted;
                setMuted(next);
                if (v) {
                  v.muted = next;
                  if (!next) v.play().catch(() => undefined);
                }
              }}
              aria-label={muted ? "Ativar som do vídeo" : "Desativar som do vídeo"}
              aria-pressed={!muted}
              className="apresentation-control apresentation-sound focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-k-scrim"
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

          {/* ---- Setas de navegação (desktop com rato) ---- */}
          <button
            type="button"
            aria-label={index === 0 && !finished ? "Primeiro slide" : "Slide anterior"}
            disabled={index === 0 && !finished}
            onClick={(e) => {
              e.stopPropagation();
              videoRef.current?.play().catch(() => undefined);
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
              videoRef.current?.play().catch(() => undefined);
              goNext();
            }}
            className="apresentation-nav apresentation-nav--next"
          >
            <ChevronRight className="h-6 w-6" strokeWidth={2.5} aria-hidden />
          </button>
          {!finished && (
            <p className="apresentation-keyhint" aria-hidden="true">
              ← → ou Espaço
            </p>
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
            <KwendiAvatar speaking={!finished} waveOnMount />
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
                      <p className="k-caption mt-3 flex items-center gap-1.5 text-k-surface/80">
                        Toca no lado direito para continuar
                        <ArrowRight className="h-4 w-4" aria-hidden />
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
