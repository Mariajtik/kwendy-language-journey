/**
 * FronteirasIntroScreen.tsx
 * --------------------------
 * Tela introdutória do jogo "Para Além de Fronteiras".
 * Mesma mecânica da ApresentationScreen: vídeo de fundo, slides estilo
 * stories com auto-avanço e CTA final "Vamos?". Acessada pelo ícone
 * AfricaPlane no header da Home. Após a primeira visualização (skip ou
 * conclusão), o flag `kwendi_seen_fronteiras_intro` faz a Home navegar
 * direto para `/para-alem-fronteiras`.
 */

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { setFlag } from "@/lib/backend/prefsFlags";
import { Volume2, VolumeX } from "lucide-react";
import fronteirasAsset from "@/assets/fronteiras.mp4.asset.json";
import { useAcessibilidade } from "@/contexts/AcessibilidadeContext";
import { Button } from "@/components/kwendi/Button";

type Slide = { bold?: string; text: string };
const SLIDES: Slide[] = [
  {
    bold: "Para Além de Fronteiras",
    text: "Um jogo para descobrir África pelos olhos de quem a vive.",
  },
  {
    text:
      "Cada país tem a sua história, os seus sabores, os seus heróis. Mas conhecemos mesmo os nossos vizinhos?",
  },
  {
    text:
      "«Sou angolano, conheço Angola.» E o Senegal? E o Quénia? E a Etiópia?",
  },
  {
    text:
      "Aqui vais responder a curiosidades de todo o continente — e ganhar diamantes a cada acerto.",
  },
  {
    text:
      "Vamos atravessar fronteiras juntos? A primeira escala já está marcada.",
  },
];

const SLIDE_DURATION = 6500;
const FLAG = "kwendi_seen_fronteiras_intro";

const FronteirasIntroScreen = () => {
  const navigate = useNavigate();
  const reduce = useReducedMotion() ?? false;
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const { autoPlayAudio } = useAcessibilidade();
  const [muted, setMuted] = useState(!autoPlayAudio);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [paused, setPaused] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (paused || finished || reduce) return;
    const t = setTimeout(() => {
      if (index < SLIDES.length - 1) setIndex(index + 1);
      else setFinished(true);
    }, SLIDE_DURATION);
    return () => clearTimeout(t);
  }, [index, paused, finished, reduce]);

  useEffect(() => {
    videoRef.current?.play().catch(() => undefined);
  }, []);

  const handleTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const side: "L" | "R" =
      e.clientX - rect.left < rect.width / 2 ? "L" : "R";
    setPaused(false);
    videoRef.current?.play().catch(() => undefined);
    if (side === "R") {
      if (index < SLIDES.length - 1) setIndex(index + 1);
      else setFinished(true);
    } else {
      if (finished) setFinished(false);
      if (index > 0) setIndex(index - 1);
    }
  };

  const handleSkip = () => {
    setFlag(FLAG);
    navigate("/para-alem-fronteiras", { replace: true });
  };

  const handleGo = () => {
    setLoading(true);
    setTimeout(() => {
      setFlag(FLAG);
      navigate("/para-alem-fronteiras", { replace: true });
    }, 900);
  };

  const current = SLIDES[index];

  return (
    <div
      className="relative w-full overflow-hidden"
      onPointerDown={() => videoRef.current?.play().catch(() => undefined)}
      style={{ minHeight: "100dvh" }}
    >
      <div className="fronteiras-intro-frame relative mx-auto h-[100dvh] w-full overflow-hidden">
        <video
          ref={videoRef}
          src={fronteirasAsset.url}
          autoPlay
          preload="auto"
          loop
          muted={muted}
          playsInline
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-k-scrim/30" />

        <div
          className="absolute inset-0"
          onClick={handleTap}
          aria-label="Área interativa: toque à direita avança, à esquerda recua"
        />

        {/* Top bar */}
        <div className="absolute left-0 right-0 top-0 z-20 flex items-center justify-between px-4 pt-4">
          <div className="mr-3 flex flex-1 gap-1">
            {SLIDES.map((_, i) => (
              <div key={i} className="h-1 flex-1 overflow-hidden rounded-k-pill bg-k-surface/30">
                <div
                  className="h-full bg-k-surface transition-all motion-reduce:transition-none"
                  style={{
                    width:
                      i < index ? "100%" : i === index && !finished ? "60%" : i === index && finished ? "100%" : "0%",
                  }}
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={handleSkip}
            className="inline-flex min-h-12 items-center rounded-k-pill border-2 border-k-surface/30 bg-k-scrim/40 px-4 k-caption font-extrabold uppercase tracking-wide text-k-surface backdrop-blur transition-colors hover:bg-k-scrim/60 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-surface"
          >
            Pular
          </button>
        </div>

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
          aria-label={muted ? "Ativar som" : "Desativar som"}
          aria-pressed={!muted}
          className="absolute right-4 top-20 z-20 grid h-12 w-12 place-items-center rounded-k-pill border-2 border-k-surface/30 bg-k-scrim/40 text-k-surface backdrop-blur transition-colors hover:bg-k-scrim/60 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-surface"
        >
          {muted ? (
            <VolumeX className="h-5 w-5" strokeWidth={2.5} aria-hidden />
          ) : (
            <Volume2 className="h-5 w-5" strokeWidth={2.5} aria-hidden />
          )}
        </button>

        {/* Bottom card */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-20 p-4 pb-8">
          <AnimatePresence mode="wait">
            {!finished ? (
              <motion.div
                key={`slide-${index}`}
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: reduce ? 0 : 0.55, ease: "easeOut" }}
                className="mx-auto max-w-xl rounded-k-lg border-2 border-k-line bg-k-paper/95 px-5 py-5 text-k-ink shadow-k-overlay backdrop-blur"
              >
                {current.bold && (
                  <p className="k-h2 mb-1 leading-tight">
                    <span className="font-extrabold">{current.bold}</span>
                  </p>
                )}
                <p className="k-body font-bold leading-relaxed">{current.text}</p>
              </motion.div>
            ) : (
              <motion.div
                key="cta"
                initial={reduce ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.6 }}
                className="pointer-events-auto flex flex-col items-center"
              >
                <Button
                  size="lg"
                  variant="green"
                  className="w-full max-w-xs"
                  loading={loading}
                  onClick={handleGo}
                >
                  Vamos?
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default FronteirasIntroScreen;
