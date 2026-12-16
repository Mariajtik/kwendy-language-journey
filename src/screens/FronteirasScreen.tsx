/**
 * FronteirasScreen.tsx
 * ---------------------
 * Ecrã de entrada do jogo "Para Além de Fronteiras".
 * O avião orbita suavemente o mapa de África (estático com movimento reduzido)
 * enquanto aguardamos as primeiras escalas. Tokens Kwendi.
 */

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, Play, Pause } from "lucide-react";
import africa from "@/assets/africa.png.asset.json";
import plane from "@/assets/plane.png.asset.json";
import musicAsset from "@/assets/perola-omboio.mp3.asset.json";
import { Button } from "@/components/kwendi/Button";
const TRACK_URL = musicAsset.url;

const FronteirasScreen = () => {
  const navigate = useNavigate();
  const reduce = useReducedMotion() ?? false;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Tentativa de autoplay silenciosa — muitos browsers exigem gesto do utilizador,
  // por isso ignoramos a rejeição e deixamos o botão tratar do início.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !TRACK_URL) return;
    audio.volume = 0.6;
    audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    return () => {
      audio.pause();
    };
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  };

  return (
    <div className="app-shell app-shell--reading k-paper-grain relative min-h-[100dvh] overflow-y-auto pb-10">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4">
        <button
          type="button"
          aria-label="Voltar"
          onClick={() => navigate("/home")}
          className="grid h-12 w-12 place-items-center rounded-k-md border-2 border-k-line bg-k-surface text-k-ink shadow-[0_3px_0_hsl(var(--k-line))] transition-[transform,box-shadow,background-color] duration-kfast hover:bg-k-paper active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper motion-reduce:transition-none motion-reduce:active:translate-y-0"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={2.5} aria-hidden />
        </button>
        <span className="k-overline text-k-ink-muted">Jogo</span>
        <div className="w-12" />
      </div>

      {/* Botão dourado de play/pause no canto superior direito */}
      <button
        type="button"
        onClick={toggle}
        aria-label={isPlaying ? "Pausar música de fundo" : "Tocar música de fundo"}
        aria-pressed={isPlaying}
        className="absolute right-4 top-4 z-30 flex h-12 w-12 items-center justify-center rounded-k-md border-2 border-k-yellow-700 bg-k-yellow-500 text-k-yellow-800 shadow-[0_4px_0_hsl(var(--k-yellow-700))] transition-[transform,box-shadow,background-color] duration-kfast active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper motion-reduce:transition-none motion-reduce:active:translate-y-0"
      >
        {isPlaying ? (
          <Pause className="h-5 w-5 fill-current" aria-hidden />
        ) : (
          <Play className="h-5 w-5 translate-x-[1px] fill-current" aria-hidden />
        )}
      </button>

      {/* Áudio de fundo (loop) */}
      <audio ref={audioRef} src={TRACK_URL} loop preload="auto" />

      {/* Mapa + avião orbital */}
      <div className="relative mx-auto mt-5 h-52 w-52">
        <img
          src={africa.url}
          alt="Mapa de África"
          className="absolute inset-0 h-full w-full object-contain"
        />
        {/* Avião posicionado via container orbital */}
        <motion.div
          className="absolute left-1/2 top-1/2 h-0 w-0"
          animate={reduce ? undefined : { rotate: 360 }}
          transition={reduce ? undefined : { duration: 14, repeat: Infinity, ease: "linear" }}
        >
          <img
            src={plane.url}
            alt=""
            aria-hidden
            className="absolute h-11 w-11 object-contain"
            style={{ transform: "translate(90px, -22px) rotate(60deg)" }}
          />
        </motion.div>
      </div>

      {/* Texto */}
      <div className="mt-5 px-6 text-center">
        <h1 className="k-h1 text-k-ink">Para Além de Fronteiras</h1>
        <p className="k-body mt-2 text-k-ink-muted">
          Testa o que sabes sobre Angola, África e os PALOPs.
        </p>

        <div className="mt-4 rounded-k-lg border-2 border-k-line bg-k-surface px-5 py-4 text-left shadow-[0_3px_0_hsl(var(--k-line))]">
          <p className="k-body-sm leading-relaxed text-k-ink">
            10 perguntas embaralhadas por partida, com explicações,
            XP, Diamantes e conquistas para desbloquear.
          </p>
        </div>

        <div className="mt-5 flex justify-center">
          <Button size="lg" variant="green" onClick={() => navigate("/para-alem-fronteiras/jogo")}>
            Começar jogo
          </Button>
        </div>

        <button
          type="button"
          onClick={() => navigate("/home")}
          className="mx-auto mt-2 inline-flex min-h-12 items-center rounded-k-sm px-4 k-body-sm font-extrabold text-k-ink-muted transition-colors hover:text-k-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
        >
          Voltar à Home
        </button>
      </div>
    </div>
  );
};

export default FronteirasScreen;
