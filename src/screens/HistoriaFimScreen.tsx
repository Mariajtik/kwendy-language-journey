/**
 * HistoriaFimScreen.tsx — quiz + curiosidade + recompensa ao fim de uma história.
 */
import { useEffect, useState } from "react";
import { animate, motion, AnimatePresence, useReducedMotion } from "framer-motion";
import confetti from "canvas-confetti";
import { useNavigate, useParams } from "react-router-dom";
import { Check, X, Sparkles, Trophy, Home } from "lucide-react";
import { getHistoria } from "@/data/historias";
import { useMissoes } from "@/hooks/useMissoes";
import { setSaldo } from "@/hooks/useSaldo";
import { playAchievement } from "@/lib/streakFx";

type Etapa = "quiz" | "curiosidade" | "recompensa";

/* Confetti colours match the Kwendi palette tokens. */
const CONFETTI_CORES = ["#FF4D4D", "#FBBD12", "#86D05D", "#78D0FF"];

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
      <div className="app-shell app-shell--reading p-8">
        <p>História indisponível.</p>
        <button onClick={() => nav("/historias")} className="underline mt-4">Voltar</button>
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
      className="app-shell app-shell--reading relative bg-background"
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
            className="px-6 pt-10 pb-32"
          >
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: `hsl(${h.cor})` }}>
              Pergunta {qIdx + 1} de {total}
            </p>
            <div className="mt-2 mb-5 h-2.5 rounded-full bg-muted overflow-hidden">
              <motion.div
                className="h-full rounded-full"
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
            <h2 className="text-2xl font-extrabold text-foreground mb-6 leading-tight">
              {q.pergunta}
            </h2>

            <div className="flex flex-col gap-3">
              {q.opcoes.map((op, i) => {
                const isSel = selecionada === i;
                const isCorreta = i === q.correta;
                const stateClass = !respondeu
                  ? "bg-card border-border"
                  : isCorreta
                  ? "bg-green-50 border-green-500 text-green-900"
                  : isSel
                  ? "bg-red-50 border-red-500 text-red-900"
                  : "bg-card border-border opacity-60";
                return (
                  <motion.button
                    key={i}
                    type="button"
                    onClick={() => responder(i)}
                    disabled={respondeu}
                    whileTap={!respondeu && !reduce ? { scale: 0.97, y: 2 } : undefined}
                    animate={
                      !reduce && respondeu && isCorreta
                        ? { scale: [1, 1.04, 1] }
                        : !reduce && respondeu && isSel && !isCorreta
                        ? { x: [0, -8, 8, -6, 6, 0] }
                        : { scale: 1, x: 0 }
                    }
                    transition={{ duration: 0.4 }}
                    className={`text-left p-4 rounded-2xl border-2 font-bold transition-colors ${stateClass}`}
                  >
                    {op}
                  </motion.button>
                );
              })}
            </div>

            {respondeu && (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 22 }}
                className={`mt-6 p-4 rounded-2xl flex items-center gap-3 ${
                  acertou ? "bg-green-50 text-green-900" : "bg-red-50 text-red-900"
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
                  className="inline-flex"
                >
                  {acertou ? <Check className="w-6 h-6" /> : <X className="w-6 h-6" />}
                </motion.span>
                <p className="font-extrabold">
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
                className="mt-6 w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl font-extrabold text-white"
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
                  className="w-full h-full object-cover"
                  initial={reduce ? false : { scale: 1.08 }}
                  animate={{ scale: 1 }}
                  transition={
                    reduce ? { duration: 0 } : { duration: 0.6, ease: [0.2, 0, 0, 1] }
                  }
                />
              </div>
            )}
            <div className="px-6 pt-6">
              <div
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold text-white"
                style={{ background: `hsl(${h.cor})` }}
              >
                <Sparkles className="w-3.5 h-3.5" /> Curiosidade
              </div>
              <h2 className="text-2xl font-extrabold text-foreground mt-3 leading-tight">
                {h.curiosidade.titulo}
              </h2>
              <p className="text-base leading-relaxed text-foreground/90 mt-3">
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
                className="mt-8 w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl font-extrabold text-white"
                style={{ background: `hsl(${h.cor})`, boxShadow: `0 4px 0 hsl(${h.corEscura})` }}
              >
                <Trophy className="w-5 h-5" /> Receber recompensa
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
            className="px-6 pt-16 pb-32 flex flex-col items-center text-center"
          >
            <div className="relative mb-6">
              {!reduce && (
                <motion.span
                  aria-hidden
                  className="absolute inset-0 rounded-full"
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
                className="relative w-28 h-28 rounded-full flex items-center justify-center"
                style={{ background: `hsl(${h.cor})`, boxShadow: `0 6px 0 hsl(${h.corEscura})` }}
              >
                <Trophy className="w-14 h-14 text-white" />
              </motion.div>
            </div>
            <motion.h2
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduce ? { duration: 0 } : { delay: 0.2, duration: 0.3 }}
              className="text-3xl font-extrabold text-foreground"
            >
              Parabéns!
            </motion.h2>
            <motion.p
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduce ? { duration: 0 } : { delay: 0.26, duration: 0.3 }}
              className="text-muted-foreground mt-2 max-w-xs"
            >
              Concluíste <span className="font-bold text-foreground">{h.titulo}</span>. Acertaste {acertos} de {total} perguntas.
            </motion.p>

            <div className="flex gap-4 mt-8">
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 18, scale: 0.85 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 280, damping: 18, delay: 0.32 }
                }
                className="px-5 py-3 rounded-2xl bg-card border border-border"
              >
                <p className="text-xs text-muted-foreground">XP</p>
                <p className="text-2xl font-extrabold tabular-nums" style={{ color: `hsl(${h.cor})` }}>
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
                className="px-5 py-3 rounded-2xl bg-card border border-border"
              >
                <p className="text-xs text-muted-foreground">Diamantes</p>
                <p className="text-2xl font-extrabold tabular-nums text-sky-500">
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
              className="mt-10 w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl font-extrabold text-white"
              style={{ background: `hsl(${h.cor})`, boxShadow: `0 4px 0 hsl(${h.corEscura})` }}
            >
              <Home className="w-5 h-5" /> Voltar às histórias
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default HistoriaFimScreen;
