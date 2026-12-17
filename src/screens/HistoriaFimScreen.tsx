/**
 * HistoriaFimScreen.tsx — quiz + curiosidade + recompensa ao fim de uma história.
 * Tokens Kwendi, opções estilo lição, ícones reais e movimento reduzido.
 */
import { useEffect, useState } from "react";
import { animate, motion, AnimatePresence, useReducedMotion } from "framer-motion";
import confetti from "canvas-confetti";
import { useNavigate, useParams } from "react-router-dom";
import { Check, X, Sparkles, Home } from "lucide-react";
import { getHistoria } from "@/data/historias";
import { useMissoes } from "@/hooks/useMissoes";
import { setSaldo } from "@/hooks/useSaldo";
import { playAchievement } from "@/lib/streakFx";
import { corIcone } from "@/lib/lojaCor";
import trofeu from "@/assets/missoes/trofeu.png";

type Etapa = "quiz" | "curiosidade" | "recompensa";

/* Confetti colours match the Kwendi palette tokens. */
const CONFETTI_CORES = ["#FF4D4D", "#FBBD12", "#86D05D", "#78D0FF"];

const BTN_HISTORIA =
  "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-k-md px-6 py-4 font-extrabold text-k-surface focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper motion-reduce:transition-none";

const CountUp = ({ to, reduce, delay = 0 }: { to: number; reduce: boolean; delay?: number }) => {
  const [val, setVal] = useState(reduce ? to : 0);
  useEffect(() => {
    if (reduce) {
      setVal(to);
      return;
    }
    const controls = animate(0, to, {
      duration: 0.9,
      delay,
      ease: "easeOut",
      onUpdate: (v) => setVal(Math.round(v)),
    });
    return () => controls.stop();
  }, [to, reduce, delay]);
  return <>{val}</>;
};

const HistoriaFimScreen = () => {
  const { id = "" } = useParams();
  const nav = useNavigate();
  const h = getHistoria(id);
  const { registrarAcao } = useMissoes();
  const reduce = useReducedMotion() ?? false;

  const [etapa, setEtapa] = useState<Etapa>("quiz");
  const [qIdx, setQIdx] = useState(0);
  const [selecionada, setSelecionada] = useState<number | null>(null);
  const [acertos, setAcertos] = useState(0);
  const [recompensado, setRecompensado] = useState(false);

  useEffect(() => {
    if (etapa !== "recompensa") return;
    playAchievement();
    if (reduce) return;
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 },
      colors: CONFETTI_CORES,
    });
  }, [etapa, reduce]);

  if (!h || h.quiz.length === 0) {
    return (
      <div className="app-shell app-shell--reading k-paper-grain p-8">
        <p className="k-body text-k-ink">História indisponível.</p>
        <button
          onClick={() => nav("/historias")}
          className="mt-4 inline-flex min-h-12 items-center k-body-sm font-extrabold text-k-blue-700 underline underline-offset-2 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
        >
          Voltar
        </button>
      </div>
    );
  }

  const q = h.quiz[qIdx];
  const total = h.quiz.length;
  const respondeu = selecionada !== null;
  const acertou = selecionada === q.correta;

  const responder = (i: number) => {
    if (respondeu) return;
    setSelecionada(i);
    if (i === q.correta) setAcertos((a) => a + 1);
  };

  const prox = () => {
    if (qIdx < total - 1) {
      setQIdx(qIdx + 1);
      setSelecionada(null);
    } else {
      setEtapa("curiosidade");
    }
  };

  const concluir = () => {
    if (!recompensado) {
      registrarAcao("historia_concluida", 1);
      setSaldo((s) => ({
        ...s,
        xp: s.xp + h.recompensa.xp,
        diamantes: s.diamantes + h.recompensa.diamantes,
      }));
      setRecompensado(true);
    }
    setEtapa("recompensa");
  };

  return (
    <motion.div
      className="app-shell app-shell--reading k-paper-grain relative"
      style={{ minHeight: "100dvh" }}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      <AnimatePresence mode="wait">
        {etapa === "quiz" && (
          <motion.div
            key="quiz"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -20 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 26 }}
            className="px-6 pb-32 pt-10"
          >
            <p className="k-overline text-k-brown-700">
              Pergunta {qIdx + 1} de {total}
            </p>
            <div className="mb-5 mt-2 h-4 overflow-hidden rounded-k-pill border-2 border-k-line bg-k-sunken">
              <motion.div
                className="h-full rounded-k-pill"
                style={{ background: `hsl(${h.cor})` }}
                initial={false}
                animate={{ width: `${((qIdx + 1) / total) * 100}%` }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 140, damping: 20 }
                }
              />
            </div>
            <h2 className="mb-6 text-2xl font-extrabold leading-tight text-k-ink">
              {q.pergunta}
            </h2>

            <div className="flex flex-col gap-3">
              {q.opcoes.map((op, i) => {
                const isSel = selecionada === i;
                const isCorreta = i === q.correta;
                const stateClass = !respondeu
                  ? "border-k-line bg-k-surface text-k-ink shadow-[0_4px_0_hsl(var(--k-line))]"
                  : isCorreta
                  ? "border-k-green-500 bg-k-green-50 text-k-green-800 shadow-[0_4px_0_hsl(var(--k-green-700))]"
                  : isSel
                  ? "border-k-red-600 bg-k-red-50 text-k-red-700 shadow-[0_4px_0_hsl(var(--k-red-700))]"
                  : "border-k-line bg-k-sunken text-k-ink-subtle shadow-none";
                return (
                  <motion.button
                    key={i}
                    type="button"
                    onClick={() => responder(i)}
                    disabled={respondeu}
                    whileTap={!respondeu && !reduce ? { scale: 0.98, y: 2 } : undefined}
                    animate={
                      !reduce && respondeu && isCorreta
                        ? { scale: [1, 1.03, 1] }
                        : !reduce && respondeu && isSel && !isCorreta
                        ? { x: [0, -8, 8, -6, 6, 0] }
                        : { scale: 1, x: 0 }
                    }
                    transition={{ duration: 0.4 }}
                    className={`flex min-h-[3.5rem] items-center justify-between gap-3 rounded-k-md border-2 p-4 text-left font-extrabold transition-colors duration-kfast focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper disabled:cursor-default motion-reduce:transition-none ${stateClass}`}
                  >
                    <span>{op}</span>
                    {respondeu && isCorreta && (
                      <Check className="h-5 w-5 shrink-0" strokeWidth={3} aria-hidden />
                    )}
                    {respondeu && isSel && !isCorreta && (
                      <X className="h-5 w-5 shrink-0" strokeWidth={3} aria-hidden />
                    )}
                  </motion.button>
                );
              })}
            </div>

            {respondeu && (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 22 }}
                className={`mt-6 flex items-center gap-3 rounded-k-lg border-2 p-4 ${
                  acertou
                    ? "border-k-green-500 bg-k-green-50 text-k-green-800"
                    : "border-k-red-600 bg-k-red-50 text-k-red-700"
                }`}
              >
                <motion.span
                  initial={reduce ? false : { scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 420, damping: 16 }
                  }
                  className="inline-flex shrink-0"
                  aria-hidden
                >
                  {acertou ? (
                    <Check className="h-6 w-6" strokeWidth={3} />
                  ) : (
                    <X className="h-6 w-6" strokeWidth={3} />
                  )}
                </motion.span>
                <p className="k-body font-extrabold">
                  {acertou ? "Boa! Acertaste." : "Quase! A resposta certa estava destacada."}
                </p>
              </motion.div>
            )}

            {respondeu && (
              <motion.button
                type="button"
                onClick={prox}
                initial={reduce ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={
                  reduce ? undefined : { y: -2, boxShadow: `0 6px 0 hsl(${h.corEscura})` }
                }
                whileTap={
                  reduce ? undefined : { y: 4, boxShadow: `0 0 0 hsl(${h.corEscura})` }
                }
                className={`mt-6 ${BTN_HISTORIA}`}
                style={{ background: `hsl(${h.cor})`, boxShadow: `0 4px 0 hsl(${h.corEscura})` }}
              >
                {qIdx === total - 1 ? "Ver curiosidade" : "Próxima pergunta"}
              </motion.button>
            )}
          </motion.div>
        )}

        {etapa === "curiosidade" && (
          <motion.div
            key="cur"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -20 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 26 }}
            className="pb-32"
          >
            {h.curiosidade.imagem && (
              <div className="h-56 w-full overflow-hidden">
                <motion.img
                  src={h.curiosidade.imagem}
                  alt={h.curiosidade.titulo}
                  className="h-full w-full object-cover"
                  initial={reduce ? false : { scale: 1.08 }}
                  animate={{ scale: 1 }}
                  transition={
                    reduce ? { duration: 0 } : { duration: 0.6, ease: [0.2, 0, 0, 1] }
                  }
                />
              </div>
            )}
            <div className="px-6 pt-6">
              <div className="inline-flex items-center gap-2 rounded-k-pill border-2 border-k-yellow-500 bg-k-yellow-50 px-3 py-1 k-caption font-extrabold uppercase tracking-wider text-k-yellow-700">
                <Sparkles className="h-3.5 w-3.5" aria-hidden /> Curiosidade
              </div>
              <h2 className="mt-3 text-2xl font-extrabold leading-tight text-k-ink">
                {h.curiosidade.titulo}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-k-ink">
                {h.curiosidade.texto}
              </p>

              <motion.button
                type="button"
                onClick={concluir}
                whileHover={
                  reduce ? undefined : { y: -2, boxShadow: `0 6px 0 hsl(${h.corEscura})` }
                }
                whileTap={
                  reduce ? undefined : { y: 4, boxShadow: `0 0 0 hsl(${h.corEscura})` }
                }
                className={`mt-8 ${BTN_HISTORIA}`}
                style={{ background: `hsl(${h.cor})`, boxShadow: `0 4px 0 hsl(${h.corEscura})` }}
              >
                <img src={trofeu} alt="" className="h-6 w-6 object-contain" /> Receber recompensa
              </motion.button>
            </div>
          </motion.div>
        )}

        {etapa === "recompensa" && (
          <motion.div
            key="rec"
            initial={reduce ? false : { opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 240, damping: 22 }}
            className="flex flex-col items-center px-6 pb-32 pt-16 text-center"
          >
            <div className="relative mb-6">
              {!reduce && (
                <motion.span
                  aria-hidden
                  className="absolute inset-0 rounded-k-pill"
                  style={{ background: `hsl(${h.cor} / 0.35)` }}
                  animate={{ scale: [1, 1.35, 1], opacity: [0.6, 0, 0.6] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                />
              )}
              <motion.div
                initial={reduce ? false : { scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 180, damping: 14, delay: 0.1 }
                }
                className="relative grid h-28 w-28 place-items-center rounded-k-pill border-2 border-k-line shadow-k-raised"
                style={{ background: `hsl(${h.cor})`, color: corIcone(h.cor) }}
              >
                <img src={trofeu} alt="" className="h-20 w-20 object-contain" />
              </motion.div>
            </div>
            <motion.h2
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduce ? { duration: 0 } : { delay: 0.2, duration: 0.3 }}
              className="text-3xl font-extrabold text-k-ink"
            >
              Parabéns!
            </motion.h2>
            <motion.p
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduce ? { duration: 0 } : { delay: 0.26, duration: 0.3 }}
              className="k-body mt-2 max-w-xs text-k-ink-muted"
            >
              Concluíste <span className="font-extrabold text-k-ink">{h.titulo}</span>. Acertaste {acertos} de {total} perguntas.
            </motion.p>

            <div className="mt-8 flex gap-4">
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 18, scale: 0.85 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 280, damping: 18, delay: 0.32 }
                }
                className="rounded-k-lg border-2 border-k-line bg-k-surface px-5 py-3 shadow-[0_3px_0_hsl(var(--k-line))]"
              >
                <p className="k-caption text-k-ink-muted">XP</p>
                <p
                  className="k-num text-2xl font-extrabold"
                  style={{ color: corIcone(h.cor) }}
                >
                  +<CountUp to={h.recompensa.xp} reduce={reduce} delay={0.4} />
                </p>
              </motion.div>
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 18, scale: 0.85 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 280, damping: 18, delay: 0.4 }
                }
                className="rounded-k-lg border-2 border-k-line bg-k-surface px-5 py-3 shadow-[0_3px_0_hsl(var(--k-line))]"
              >
                <p className="k-caption text-k-ink-muted">Diamantes</p>
                <p className="k-num text-2xl font-extrabold text-k-blue-700">
                  +<CountUp to={h.recompensa.diamantes} reduce={reduce} delay={0.48} />
                </p>
              </motion.div>
            </div>

            <motion.button
              type="button"
              onClick={() => nav("/historias")}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduce ? { duration: 0 } : { delay: 0.5, duration: 0.3 }}
              whileHover={
                reduce ? undefined : { y: -2, boxShadow: `0 6px 0 hsl(${h.corEscura})` }
              }
              whileTap={
                reduce ? undefined : { y: 4, boxShadow: `0 0 0 hsl(${h.corEscura})` }
              }
              className={`mt-10 ${BTN_HISTORIA}`}
              style={{ background: `hsl(${h.cor})`, boxShadow: `0 4px 0 hsl(${h.corEscura})` }}
            >
              <Home className="h-5 w-5" strokeWidth={2.5} aria-hidden /> Voltar às histórias
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default HistoriaFimScreen;
