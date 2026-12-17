/**
 * FronteirasJogoScreen.tsx
 * -------------------------
 * Jogo interativo de perguntas e respostas sobre Angola, PALOPs e África.
 * - Embaralha perguntas e opções a cada partida (10 perguntas).
 * - Marca correto/errado, mostra explicação e dá XP + Diamantes.
 * - Conquistas locais por tempo, constância e respostas certas.
 * - Música de fundo (Perola-Omboio.mp3) em loop, com botão dourado de play/pause.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ChevronLeft, Play, Pause, Check, X } from "lucide-react";
import KwendiIcon from "@/components/icons/KwendiIcon";
import BadgeStar from "@/components/missoes/BadgeStar";
import trofeu from "@/assets/missoes/trofeu.png";
import { PERGUNTAS, type Pergunta } from "@/data/fronteirasPerguntas";
import musicAsset from "@/assets/perola-omboio.mp3.asset.json";
import { useSaldo } from "@/hooks/useSaldo";
import { useMissoes } from "@/hooks/useMissoes";
import { CONQUISTAS, type ConquistaDef } from "@/data/conquistas";
import {
  PAISES,
  PAISES_PALOP,
  paisPorId,
} from "@/data/paisesAfrica";
import { sons, setMudo } from "@/data/sonsFronteiras";
import { usePassaporte } from "@/hooks/usePassaporte";
import MapaAfricaViva from "@/components/fronteiras/MapaAfricaViva";
import Confetes from "@/components/fronteiras/Confetes";
import Cronometro from "@/components/fronteiras/Cronometro";
import CartaoCuriosidade from "@/components/fronteiras/CartaoCuriosidade";
import CartaoResultado from "@/components/fronteiras/CartaoResultado";
import { useAcessibilidade } from "@/contexts/AcessibilidadeContext";
import { Button } from "@/components/kwendi/Button";

const TRACK_URL = musicAsset.url;
const TOTAL_POR_PARTIDA = 10;
const STATS_KEY = "kwendi:fronteiras:stats";
const TEMPO_PERGUNTA_MS = 12000;

interface FronteirasStats {
  partidas: number;
  acertosTotais: number;
  melhorStreak: number;
  tempoTotalMs: number;
  diasJogados: string[];
  conquistas: string[];
}

const DEFAULT_STATS: FronteirasStats = {
  partidas: 0,
  acertosTotais: 0,
  melhorStreak: 0,
  tempoTotalMs: 0,
  diasJogados: [],
  conquistas: [],
};

function loadStats(): FronteirasStats {
  if (typeof window === "undefined") return DEFAULT_STATS;
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return DEFAULT_STATS;
    return { ...DEFAULT_STATS, ...(JSON.parse(raw) as Partial<FronteirasStats>) };
  } catch {
    return DEFAULT_STATS;
  }
}

function saveStats(s: FronteirasStats) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STATS_KEY, JSON.stringify(s));
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Embaralha as opções e ajusta o índice da resposta correta */
function shuffleOpcoes(p: Pergunta): Pergunta {
  const indices = shuffle(p.opcoes.map((_, i) => i));
  return {
    ...p,
    opcoes: indices.map((i) => p.opcoes[i]),
    respostaCorreta: indices.indexOf(p.respostaCorreta),
  };
}

const FronteirasJogoScreen = () => {
  const navigate = useNavigate();
  const { update } = useSaldo();
  const { desbloquearConquista } = useMissoes();
  const { carimbados, carimbar } = usePassaporte();
  const { autoPlayAudio } = useAcessibilidade();
  const reduce = useReducedMotion() ?? false;

  /* ---------- Música de fundo ---------- */
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = 0.5;
    if (autoPlayAudio) {
      a.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      setMudo(false);
    } else {
      // Padrão: mudo. O usuário pode iniciar manualmente com o botão.
      setIsPlaying(false);
      setMudo(true);
    }
    return () => a.pause();
  }, [autoPlayAudio]);

  const toggleMusic = () => {
    const a = audioRef.current;
    if (!a) return;
    if (isPlaying) {
      a.pause();
      setIsPlaying(false);
      setMudo(true);
    } else {
      a.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      setMudo(false);
    }
  };

  /* ---------- Estado do jogo ---------- */
  const [perguntas, setPerguntas] = useState<Pergunta[]>(() =>
    shuffle(PERGUNTAS).slice(0, TOTAL_POR_PARTIDA).map(shuffleOpcoes)
  );
  const [indice, setIndice] = useState(0);
  const [escolha, setEscolha] = useState<number | null>(null);
  const [acertos, setAcertos] = useState(0);
  const [streak, setStreak] = useState(0);
  const [melhorStreak, setMelhorStreak] = useState(0);
  const [terminou, setTerminou] = useState(false);
  const [xpGanho, setXpGanho] = useState(0);
  const [diaGanho, setDiaGanho] = useState(0);
  const [novasConquistas, setNovasConquistas] = useState<ConquistaDef[]>([]);
  const startRef = useRef<number>(performance.now());
  const [confetesOn, setConfetesOn] = useState(false);
  const [multiplicadores, setMultiplicadores] = useState<number[]>([]);
  const [paisesAcertadosPartida, setPaisesAcertadosPartida] = useState<string[]>([]);
  const respostaStart = useRef<number>(performance.now());

  const perguntaAtual = perguntas[indice];
  const paisAtual = useMemo(
    () => (perguntaAtual ? paisPorId(perguntaAtual.id) : PAISES.AFR),
    [perguntaAtual],
  );
  const progresso = ((indice + (escolha != null ? 1 : 0)) / TOTAL_POR_PARTIDA) * 100;

  // Reinicia o cronómetro sempre que muda a pergunta
  useEffect(() => {
    respostaStart.current = performance.now();
  }, [indice]);

  const handleEscolher = (i: number) => {
    if (escolha != null) return;
    setEscolha(i);
    const certo = i === perguntaAtual.respostaCorreta;
    const tempoResposta = performance.now() - respostaStart.current;
    const mult =
      tempoResposta < 4000 ? 2 : tempoResposta < 8000 ? 1.5 : 1;
    if (certo) {
      setAcertos((a) => a + 1);
      setStreak((s) => {
        const ns = s + 1;
        setMelhorStreak((m) => Math.max(m, ns));
        return ns;
      });
      setConfetesOn(true);
      sons.acerto();
      setMultiplicadores((prev) => [...prev, mult]);
      if (paisAtual.iso !== "AFR") {
        carimbar(paisAtual.iso);
        setPaisesAcertadosPartida((prev) =>
          prev.includes(paisAtual.iso) ? prev : [...prev, paisAtual.iso],
        );
      }
    } else {
      setStreak(0);
      sons.erro();
      setMultiplicadores((prev) => [...prev, 1]);
    }
  };

  const handleTimeout = useCallback(() => {
    if (escolha != null) return;
    // Marca como errado, sem selecionar opção
    setEscolha(-1);
    setStreak(0);
    sons.erro();
    setMultiplicadores((prev) => [...prev, 1]);
  }, [escolha]);

  const proxima = () => {
    setConfetesOn(false);
    if (indice + 1 >= perguntas.length) {
      finalizar();
    } else {
      setIndice((i) => i + 1);
      setEscolha(null);
    }
  };

  const finalizar = () => {
    const tempoMs = performance.now() - startRef.current;
    const hoje = new Date().toISOString().slice(0, 10);

    // calcula XP e diamantes
    let xp = acertos * 10 + 20; // 10 por acerto + 20 por completar
    let dia = acertos * 1;
    // Multiplicador médio de rapidez
    const multMedio =
      multiplicadores.length > 0
        ? multiplicadores.reduce((a, b) => a + b, 0) / multiplicadores.length
        : 1;
    xp = Math.round(xp * multMedio);
    if (melhorStreak >= 3) {
      xp += 15;
      dia += 2;
    }
    if (melhorStreak >= 5) {
      xp += 30;
      dia += 5;
    }
    if (acertos === TOTAL_POR_PARTIDA) {
      xp += 50;
      dia += 10;
    }

    // atualiza stats persistentes e conquistas
    const prev = loadStats();
    const diasJogados = prev.diasJogados.includes(hoje)
      ? prev.diasJogados
      : [...prev.diasJogados, hoje];
    const next: FronteirasStats = {
      partidas: prev.partidas + 1,
      acertosTotais: prev.acertosTotais + acertos,
      melhorStreak: Math.max(prev.melhorStreak, melhorStreak),
      tempoTotalMs: prev.tempoTotalMs + tempoMs,
      diasJogados,
      conquistas: prev.conquistas.slice(),
    };

    // Avalia conquistas centrais (categoria "fronteiras")
    const desbloqueadas: ConquistaDef[] = [];
    const tentar = (id: string, condicao: boolean, progresso?: number) => {
      const def = CONQUISTAS.find((c) => c.id === id);
      if (!def) return;
      if (condicao) {
        // se ainda não estava marcada localmente, mostramos na lista de novas
        if (!next.conquistas.includes(id)) {
          next.conquistas.push(id);
          desbloqueadas.push(def);
        }
        desbloquearConquista(id, progresso ?? def.meta);
      } else if (progresso != null) {
        // só atualiza progresso parcial sem desbloquear
        desbloquearConquista(id, Math.min(progresso, def.meta - 1));
      }
    };

    tentar("fr1", next.partidas >= 1, next.partidas);
    tentar("fr2", next.acertosTotais >= 10, next.acertosTotais);
    tentar("fr3", next.acertosTotais >= 50, next.acertosTotais);
    tentar("fr4", melhorStreak >= 5);
    tentar("fr5", acertos === TOTAL_POR_PARTIDA);
    tentar("fr6", diasJogados.length >= 3, diasJogados.length);
    tentar("fr7", next.tempoTotalMs >= 10 * 60 * 1000);

    // Conquistas de passaporte (fr8..fr10)
    const isoCarimbados = Object.keys(carimbados);
    // Nota: acabámos de carimbar durante a partida — reflete-se em carimbados
    const palopCount = PAISES_PALOP.filter((p) => isoCarimbados.includes(p.iso)).length;
    tentar("fr8", palopCount >= 5, palopCount);
    tentar("fr9", isoCarimbados.length >= 20, isoCarimbados.length);
    tentar("fr10", isoCarimbados.length >= 54, isoCarimbados.length);

    saveStats(next);
    update((s) => ({ ...s, xp: s.xp + xp, diamantes: s.diamantes + dia }));

    setXpGanho(xp);
    setDiaGanho(dia);
    setNovasConquistas(desbloqueadas);
    setTerminou(true);
  };

  const jogarNovamente = () => {
    setPerguntas(shuffle(PERGUNTAS).slice(0, TOTAL_POR_PARTIDA).map(shuffleOpcoes));
    setIndice(0);
    setEscolha(null);
    setAcertos(0);
    setStreak(0);
    setMelhorStreak(0);
    setXpGanho(0);
    setDiaGanho(0);
    setNovasConquistas([]);
    setTerminou(false);
    setMultiplicadores([]);
    setPaisesAcertadosPartida([]);
    setConfetesOn(false);
    startRef.current = performance.now();
  };

  /* ---------- Render ---------- */
  return (
    <div className="app-shell app-shell--lesson k-paper-grain relative min-h-[100dvh] overflow-hidden">
      {/* Header */}
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 pt-4">
        <button
          aria-label="Voltar"
          onClick={() => navigate("/para-alem-fronteiras")}
          className="grid h-12 w-12 place-items-center rounded-k-md border-2 border-k-line bg-k-surface text-k-ink shadow-[0_3px_0_hsl(var(--k-line))] transition-[transform,box-shadow,background-color] duration-kfast hover:bg-k-paper active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper motion-reduce:transition-none motion-reduce:active:translate-y-0"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={2.5} aria-hidden />
        </button>
        <span className="k-overline text-k-ink-muted">
          Para Além de Fronteiras
        </span>
        <div className="w-12" />
      </div>

      {/* Botão dourado de play/pause */}
      <button
        onClick={toggleMusic}
        aria-label={isPlaying ? "Pausar música" : "Tocar música"}
        aria-pressed={isPlaying}
        className="absolute right-4 top-4 z-30 grid h-12 w-12 place-items-center rounded-k-md border-2 border-k-yellow-700 bg-k-yellow-500 text-k-yellow-800 shadow-[0_4px_0_hsl(var(--k-yellow-700))] transition-[transform,box-shadow] duration-kfast active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper motion-reduce:transition-none motion-reduce:active:translate-y-0"
      >
        {isPlaying ? (
          <Pause className="h-5 w-5 fill-current" aria-hidden />
        ) : (
          <Play className="h-5 w-5 translate-x-[1px] fill-current" aria-hidden />
        )}
      </button>

      <audio ref={audioRef} src={TRACK_URL} loop preload="auto" />

      {/* Barra de progresso */}
      {!terminou && (
        <div className="mx-auto mt-4 w-full max-w-4xl px-5">
          <div className="mb-1.5 flex items-center justify-between k-caption font-extrabold text-k-ink-muted">
            <span className="k-num">
              {indice + 1}/{TOTAL_POR_PARTIDA}
            </span>
            <span className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-k-green-700">
                <Check className="h-4 w-4" strokeWidth={3} aria-hidden /> <span className="k-num">{acertos}</span>
              </span>
              <span className="flex items-center gap-1">
                <KwendiIcon name="chamaAcesa" className="h-4 w-4" /> <span className="k-num">{streak}</span>
              </span>
            </span>
          </div>
          <div className="h-4 w-full overflow-hidden rounded-k-pill border-2 border-k-line bg-k-sunken">
            <motion.div
              className="h-full rounded-k-pill bg-k-green-500"
              animate={{ width: `${progresso}%` }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 20 }}
            />
          </div>
          <div className="mt-2">
            <Cronometro
              active={escolha == null && !terminou}
              durationMs={TEMPO_PERGUNTA_MS}
              onTimeout={handleTimeout}
            />
          </div>
        </div>
      )}

      {/* Conteúdo */}
      <div className="mx-auto w-full max-w-4xl px-5 pb-10 pt-4">
        <AnimatePresence mode="wait">
          {!terminou ? (
            <motion.div
              key={perguntaAtual.id}
              initial={reduce ? false : { opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, x: -30 }}
              transition={{ duration: reduce ? 0 : 0.25 }}
            >
              {/* Mapa vivo com pin do país da pergunta */}
              <div className="relative mb-4">
                <MapaAfricaViva pais={paisAtual} revelar={escolha != null} height={180} />
                <Confetes
                  active={confetesOn && escolha === perguntaAtual.respostaCorreta}
                  colors={paisAtual.bandeira}
                />
              </div>

              <div className="mb-5 rounded-k-lg border-2 border-k-line bg-k-blue-50 px-5 py-5 text-k-ink shadow-[0_5px_0_hsl(var(--k-blue-500))]">
                <span className="k-overline text-k-blue-700">
                  {perguntaAtual.categoria}
                </span>
                <h2 className="k-h3 mt-1 leading-snug text-k-ink">
                  {perguntaAtual.enunciado}
                </h2>
              </div>

              <div className="flex flex-col gap-3">
                {perguntaAtual.opcoes.map((op, i) => {
                  const certo = i === perguntaAtual.respostaCorreta;
                  const isEscolhida = escolha === i;
                  const mostrarResultado = escolha != null;

                  let stateClass =
                    "border-k-line bg-k-surface text-k-ink shadow-[0_4px_0_hsl(var(--k-line))] hover:bg-k-paper";
                  if (mostrarResultado && certo) {
                    stateClass =
                      "border-k-green-500 bg-k-green-50 text-k-green-800 shadow-[0_4px_0_hsl(var(--k-green-700))]";
                  } else if (mostrarResultado && isEscolhida && !certo) {
                    stateClass =
                      "border-k-red-600 bg-k-red-50 text-k-red-700 shadow-[0_4px_0_hsl(var(--k-red-700))]";
                  } else if (mostrarResultado) {
                    stateClass = "border-k-line bg-k-sunken text-k-ink-subtle shadow-none";
                  }

                  const animacao = reduce
                    ? undefined
                    : mostrarResultado && certo
                      ? { scale: [1, 1.03, 1], x: 0 }
                      : mostrarResultado && isEscolhida && !certo
                        ? { x: [0, -8, 8, -6, 6, 0], scale: 1 }
                        : { x: 0, scale: 1 };

                  return (
                    <motion.button
                      key={i}
                      type="button"
                      disabled={escolha != null}
                      onClick={() => handleEscolher(i)}
                      whileTap={escolha != null || reduce ? undefined : { scale: 0.98, y: 3 }}
                      animate={animacao}
                      transition={{ duration: reduce ? 0 : 0.4 }}
                      className={`flex min-h-[3.5rem] items-center justify-between gap-3 rounded-k-md border-2 px-4 py-3.5 text-left text-base font-extrabold transition-colors duration-kfast focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper disabled:cursor-default motion-reduce:transition-none ${stateClass}`}
                    >
                      <span>{op}</span>
                      {mostrarResultado && certo && (
                        <motion.span
                          initial={reduce ? false : { scale: 0, rotate: -20 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 16 }}
                          className="inline-flex shrink-0"
                          aria-hidden
                        >
                          <Check className="h-5 w-5" strokeWidth={3} />
                        </motion.span>
                      )}
                      {mostrarResultado && isEscolhida && !certo && (
                        <motion.span
                          initial={reduce ? false : { scale: 0, rotate: -20 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 16 }}
                          className="inline-flex shrink-0"
                          aria-hidden
                        >
                          <X className="h-5 w-5" strokeWidth={3} />
                        </motion.span>
                      )}
                    </motion.button>
                  );
                })}
              </div>

              {escolha != null && (
                <motion.div
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={reduce ? { duration: 0 } : undefined}
                  className="mt-5"
                >
                  <CartaoCuriosidade
                    pais={paisAtual}
                    acertou={escolha === perguntaAtual.respostaCorreta}
                    respostaCorreta={perguntaAtual.opcoes[perguntaAtual.respostaCorreta]}
                    explicacao={perguntaAtual.explicacao}
                  />
                  <div className="mt-4">
                    <Button
                      block
                      size="lg"
                      variant={escolha === perguntaAtual.respostaCorreta ? "green" : "primary"}
                      onClick={proxima}
                    >
                      {indice + 1 >= perguntas.length ? "Ver resultados" : "Continuar"}
                    </Button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="resultados"
              initial={reduce ? false : { opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 24 }}
              className="pt-6"
            >
              <div className="text-center">
                <div className="mx-auto grid h-20 w-20 place-items-center rounded-k-pill border-2 border-k-yellow-700 bg-k-yellow-500 text-k-yellow-800 shadow-[0_5px_0_hsl(var(--k-yellow-700))]">
                  <img src={trofeu} alt="" className="h-12 w-12 object-contain" />
                </div>
                <h2 className="k-h2 mt-4 text-k-ink">
                  Partida concluída!
                </h2>
                <p className="k-body mt-1 text-k-ink-muted">
                  Acertaste {acertos} de {TOTAL_POR_PARTIDA} perguntas
                </p>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="rounded-k-lg border-2 border-k-line bg-k-surface px-3 py-3 text-center shadow-[0_3px_0_hsl(var(--k-line))]">
                  <p className="k-overline text-k-ink-subtle">XP</p>
                  <p className="k-h3 k-num mt-1 text-k-ink">+{xpGanho}</p>
                </div>
                <div className="rounded-k-lg border-2 border-k-line bg-k-surface px-3 py-3 text-center shadow-[0_3px_0_hsl(var(--k-line))]">
                  <p className="k-overline text-k-ink-subtle">Diamantes</p>
                  <p className="k-h3 k-num mt-1 text-k-ink">+{diaGanho}</p>
                </div>
                <div className="rounded-k-lg border-2 border-k-line bg-k-surface px-3 py-3 text-center shadow-[0_3px_0_hsl(var(--k-line))]">
                  <p className="k-overline text-k-ink-subtle">Streak</p>
                  <p className="k-h3 k-num mt-1 text-k-ink">{melhorStreak}</p>
                </div>
              </div>

              {novasConquistas.length > 0 && (
                <div className="mt-6">
                  <p className="k-overline mb-2 text-k-ink-subtle">
                    Conquistas desbloqueadas
                  </p>
                  <div className="flex flex-col gap-2">
                     {novasConquistas.map((c) => {
                      return (
                        <div
                          key={c.id}
                          className="flex items-center gap-3 rounded-k-lg border-2 border-k-line bg-k-yellow-50 px-4 py-3 text-k-ink shadow-[0_4px_0_hsl(var(--k-yellow-500))]"
                        >
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-k-md border-2 border-k-line bg-k-surface shadow-[0_3px_0_hsl(var(--k-line))]" aria-hidden>
                            <BadgeStar cor={c.badge} className="h-9 w-9" />
                          </span>
                          <div>
                            <p className="k-body-sm font-extrabold">{c.titulo}</p>
                            <p className="k-caption text-k-ink-muted">{c.descricao}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Passaporte: países visitados nesta partida */}
              {paisesAcertadosPartida.length > 0 && (
                <div className="mt-6">
                  <p className="k-overline mb-2 text-k-ink-subtle">
                    Passaporte carimbado
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {paisesAcertadosPartida.map((iso, idx) => {
                      const p = PAISES[iso];
                      if (!p) return null;
                      return (
                        <motion.div
                          key={iso}
                          initial={reduce ? false : { scale: 0, rotate: 30 }}
                          animate={{ scale: 1, rotate: reduce ? 0 : -6 }}
                          transition={reduce ? { duration: 0 } : { delay: idx * 0.12, type: "spring", stiffness: 320, damping: 12 }}
                          onAnimationStart={() => sons.carimbo()}
                          className="flex items-center gap-1.5 rounded-k-pill border-2 border-dashed border-k-line-strong bg-k-surface px-2.5 py-1 text-k-ink shadow-[0_2px_0_hsl(var(--k-line))]"
                        >
                          <span className="rounded-k-sm bg-k-sunken px-1.5 py-0.5 k-caption font-extrabold tracking-wider text-k-ink">
                            {p.iso}
                          </span>
                          <span className="k-caption font-extrabold">{p.nome}</span>
                        </motion.div>
                      );
                    })}
                  </div>
                  <p className="k-caption mt-2 font-bold text-k-ink-muted">
                    Total no passaporte: {Object.keys(carimbados).length}/54
                  </p>
                </div>
              )}

              {/* Cartão partilhável */}
              <CartaoResultado
                acertos={acertos}
                total={TOTAL_POR_PARTIDA}
                streak={melhorStreak}
                paisesAcertados={Object.keys(carimbados)}
              />

              <div className="mt-8 flex flex-col gap-3">
                <Button block size="lg" variant="green" onClick={jogarNovamente}>
                  Jogar novamente
                </Button>
                <Button block size="lg" variant="secondary" onClick={() => navigate("/home")}>
                  Voltar à Home
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default FronteirasJogoScreen;
