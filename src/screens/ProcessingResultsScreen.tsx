/**
 * ProcessingResultsScreen.tsx
 * Tela pós-teste: Kwendi pensa 4s e revela o resumo CEFR + trilha.
 * A lógica de redirecionamento depende do (nível declarado × CEFR detectado).
 * Tokens Kwendi, ícones reais e movimento reduzido.
 */

import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import kwendiImg from "@/assets/characters/kwendi-cutout.png";
import { setNivelamento } from "@/hooks/useNivelamento";
import { setSaldo } from "@/hooks/useSaldo";
import { rotularUnidade } from "@/data/nivelamento";
import { ehCefrAvancado, ehCefrIniciante } from "@/data/nivelamento/motor";
import {
  CATEGORIAS_LABEL,
  type Categoria,
  type Cefr,
} from "@/data/nivelamento/banco";
import { Button } from "@/components/kwendi/Button";

const ProcessingResultsScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const reduce = useReducedMotion() ?? false;
  const state =
    (location.state as {
      level?: string;
      username?: string;
      acertos?: number;
      total?: number;
      percentagem?: number;
      unidadeSugerida?: string | null;
      cefr?: Cefr;
      pontosFortes?: Categoria[];
      pontosFracos?: Categoria[];
      trilhaSugerida?: string[];
      categorias?: Record<Categoria, { acertos: number; total: number }>;
    }) || {};
  const declarado = state.level || "Iniciante";
  const acertos = state.acertos;
  const total = state.total;
  const percentagem = state.percentagem;
  const cefr = state.cefr ?? null;
  const pontosFortes = state.pontosFortes ?? [];
  const pontosFracos = state.pontosFracos ?? [];
  const trilhaSugerida = state.trilhaSugerida ?? [];
  const categorias = state.categorias ?? null;
  const temResultado = typeof acertos === "number" && typeof total === "number";

  // Regra de posicionamento: nome amigável do declarado.
  const declaradoIsAvancado =
    declarado.toLowerCase().startsWith("avan") || declarado.toLowerCase().startsWith("inter");
  // Se declarou avançado/intermédio mas foi detectado iniciante → força bloqueio.
  const forcarIniciante = !!(cefr && ehCefrIniciante(cefr) && declaradoIsAvancado);
  const detectadoAvancado = !!(cefr && ehCefrAvancado(cefr));
  const unidadeSugerida = forcarIniciante ? "m1u1" : state.unidadeSugerida ?? null;
  const ancao = percentagem === 100 && temResultado;

  const [phase, setPhase] = useState<"thinking" | "done">("thinking");

  useEffect(() => {
    const t = setTimeout(() => setPhase("done"), 4000);
    return () => clearTimeout(t);
  }, []);

  const aoContinuar = () => {
    if (temResultado) {
      if (ancao) {
        setSaldo((s) => ({ ...s, xp: s.xp + 250, diamantes: s.diamantes + 500 }));
      }
      setNivelamento(() => ({
        fez: true,
        ancao,
        percentagem: percentagem ?? 0,
        acertos: acertos ?? 0,
        total: total ?? 0,
        unidadeSugerida: ancao ? null : unidadeSugerida,
        // Ancião ou detectado C1/C2 desbloqueiam todo o curso.
        todosDesbloqueados: ancao || detectadoAvancado,
        popupPendente: ancao ? "ancao" : "posicionado",
        cefr,
        pontosFortes,
        pontosFracos,
        trilhaSugerida,
      }));
    }
    // A HomeScreen já reage a `popupPendente=posicionado` e faz
    // `completarAteUnidade(unidadeSugerida)`, colocando o utilizador na
    // unidade certa da árvore do currículo.
    navigate("/home");
  };

  /** Texto principal do resultado consoante (declarado × detectado). */
  const mensagemResultado = () => {
    if (!temResultado || !cefr) return null;
    if (ancao) return <>Acertou tudo! Você executou uma proeza de poucos.</>;
    if (forcarIniciante) {
      return (
        <>
          Detectámos <strong>nível Iniciante ({cefr})</strong>. Recomendamos começar do básico
          — segue-nos pela primeira unidade.
        </>
      );
    }
    if (detectadoAvancado) {
      return (
        <>
          <strong>Nível Avançado ({cefr})</strong> detectado! Vamos abrir o curso todo para
          revisão e começar aqui: <strong>{rotularUnidade(unidadeSugerida!)}</strong>.
        </>
      );
    }
    return (
      <>
        <strong>Nível {cefr}</strong> detectado. Começamos por aqui:{" "}
        <strong>{rotularUnidade(unidadeSugerida!)}</strong>.
      </>
    );
  };

  const rotuloBotao =
    forcarIniciante || (unidadeSugerida && !ancao)
      ? "Começar a aprender"
      : ancao
      ? "Explorar o curso"
      : "Continuar";

  /* Rabisco animado: path com strokeDasharray "desenhando e apagando" */
  const Scribble = ({
    d,
    delay = 0,
  }: {
    d: string;
    delay?: number;
  }) => (
    <motion.path
      d={d}
      fill="none"
      stroke="hsl(var(--k-ink))"
      strokeWidth={2}
      strokeLinecap="round"
      strokeDasharray="60"
      initial={{ strokeDashoffset: reduce ? 0 : 60 }}
      animate={reduce ? { strokeDashoffset: 0 } : { strokeDashoffset: [60, 0, 0, -60] }}
      transition={
        reduce
          ? { duration: 0 }
          : {
              duration: 1.6,
              times: [0, 0.4, 0.6, 1],
              repeat: Infinity,
              delay,
              ease: "easeInOut",
            }
      }
    />
  );

  return (
    <div
      className="app-shell app-shell--lesson k-paper-grain relative flex flex-col items-center px-6 py-10"
      style={{ minHeight: "100dvh" }}
    >
      {/* Kwendi + nuvem de pensamento, com linha sob os pés */}
      <div className="relative flex w-full flex-col items-center">
        <div className="relative" style={{ width: 220, height: 280 }}>
          {/* Nuvem de pensamento, posicionada acima/à esquerda da cabeça */}
          <svg
            viewBox="0 0 200 140"
            className="absolute"
            style={{ width: 150, height: 105, top: -30, left: -70 }}
          >
            {/* Bolhinhas conectando à cabeça */}
            <circle cx="160" cy="120" r="5" fill="hsl(var(--k-surface))" stroke="hsl(var(--k-ink))" strokeWidth="2" />
            <circle cx="145" cy="108" r="7" fill="hsl(var(--k-surface))" stroke="hsl(var(--k-ink))" strokeWidth="2" />
            {/* Nuvem principal */}
            <path
              d="M 70 90
                 C 50 90, 40 70, 60 60
                 C 55 40, 80 30, 95 45
                 C 105 25, 140 30, 145 50
                 C 170 50, 180 75, 160 90
                 C 165 105, 140 110, 125 100
                 C 115 115, 85 110, 80 100
                 C 70 105, 60 100, 70 90 Z"
              fill="hsl(var(--k-surface))"
              stroke="hsl(var(--k-ink))"
              strokeWidth="2.5"
            />
            <AnimatePresence mode="wait">
              {phase === "thinking" ? (
                <motion.g
                  key="scribbles"
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <Scribble d="M 80 65 Q 95 55, 110 65 T 140 65" delay={0} />
                  <Scribble d="M 85 75 Q 105 70, 125 78 T 150 75" delay={0.3} />
                  <Scribble d="M 90 85 Q 110 80, 130 88" delay={0.6} />
                </motion.g>
              ) : (
                <motion.text
                  key="bang"
                  x="110"
                  y="92"
                  textAnchor="middle"
                  fontSize="56"
                  fontWeight="900"
                  fill="hsl(var(--k-red-700))"
                  initial={reduce ? false : { scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={reduce ? { duration: 0 } : { type: "spring", duration: 0.6 }}
                >
                  !
                </motion.text>
              )}
            </AnimatePresence>
          </svg>

          {/* Kwendi de corpo inteiro */}
          <img
            src={kwendiImg}
            alt="Kwendi"
            className="absolute bottom-0 left-1/2 h-full w-auto -translate-x-1/2 object-contain"
          />
          {/* Linha encostada nas botas (a Kwendi pisa nela) */}
          <div
            className="absolute left-1/2 h-px -translate-x-1/2 bg-k-ink"
            style={{ bottom: 24, width: "70%" }}
          />
        </div>
      </div>

      {/* Conteúdo dinâmico */}
      <div className="mt-6 flex w-full max-w-sm flex-1 flex-col items-center justify-center text-center">
        <AnimatePresence mode="wait">
          {phase === "thinking" ? (
            <motion.p
              key="wait"
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.6 }}
              className="k-body font-extrabold text-k-ink"
            >
              Aguarde um pouco, está bem? Daqui a nada receberá os resultados!
            </motion.p>
          ) : (
            <motion.div
              key="results"
              initial={reduce ? false : "hidden"}
              animate="visible"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.35 } },
              }}
              className="flex w-full flex-col items-center gap-4"
            >
              {/* Badge CEFR grande */}
              {temResultado && cefr && (
                <motion.div
                  variants={{
                    hidden: { opacity: 0, scale: 0.7 },
                    visible: { opacity: 1, scale: 1, transition: { type: "spring", duration: 0.6 } },
                  }}
                  className="rounded-k-pill border-2 border-k-blue-700 bg-k-blue-500 px-5 py-1.5 k-h3 text-k-blue-700 shadow-[0_4px_0_hsl(var(--k-blue-700))]"
                >
                  {cefr}
                </motion.div>
              )}

              {(temResultado
                ? [
                    <>A sua pontuação: <strong>{acertos}/{total} ({percentagem}%)</strong></>,
                    <>O seu nível declarado: <strong>{declarado}</strong></>,
                    mensagemResultado(),
                  ]
                : [
                    <>A sua pontuação: <strong>78/100</strong></>,
                    <>O seu nível: <strong>{declarado}</strong></>,
                    <>Você acertou a maioria das saudações e cumprimentos, mas ainda há espaço para melhorar a pronúncia.</>,
                  ]
              ).map((content, i) => (
                <motion.p
                  key={i}
                  variants={{
                    hidden: { opacity: 0, y: 10 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                  }}
                  className="k-body text-k-ink [&_strong]:font-extrabold"
                >
                  {content}
                </motion.p>
              ))}

              {/* Categorias — pontos fortes / a melhorar */}
              {categorias && (
                <motion.div
                  variants={{
                    hidden: { opacity: 0, y: 10 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                  }}
                  className="w-full rounded-k-lg border-2 border-k-line bg-k-surface p-3 text-left shadow-[0_4px_0_hsl(var(--k-line))]"
                >
                  <p className="k-overline mb-2 text-k-ink-subtle">
                    Desempenho por área
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {(Object.keys(categorias) as Categoria[])
                      .filter((c) => categorias[c].total > 0)
                      .map((c) => {
                        const cat = categorias[c];
                        const pct = Math.round((cat.acertos / cat.total) * 100);
                        const forte = pontosFortes.includes(c);
                        const fraco = pontosFracos.includes(c);
                        return (
                          <div key={c} className="flex items-center gap-2 k-caption">
                            <span className="flex-1 truncate text-k-ink">{CATEGORIAS_LABEL[c]}</span>
                            <div className="h-2 w-20 overflow-hidden rounded-k-pill bg-k-sunken">
                              <div
                                className="h-full rounded-k-pill"
                                style={{
                                  width: `${pct}%`,
                                  background: forte
                                    ? "hsl(var(--k-green-500))"
                                    : fraco
                                    ? "hsl(var(--k-red-500))"
                                    : "hsl(var(--k-blue-500))",
                                }}
                              />
                            </div>
                            <span className="k-num w-8 text-right font-extrabold text-k-ink-muted">
                              {pct}%
                            </span>
                          </div>
                        );
                      })}
                  </div>
                </motion.div>
              )}

              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 10 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                }}
                className="mt-4 w-full"
              >
                <Button block size="lg" variant="green" onClick={aoContinuar}>
                  {rotuloBotao}
                </Button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ProcessingResultsScreen;
