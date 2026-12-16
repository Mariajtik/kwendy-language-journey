/**
 * LessonScreen.tsx
 * Tela de execução de lição estilo Duolingo (front-end apenas).
 * Barra de progresso, perguntas de múltipla escolha em Umbundu,
 * feedback verde/vermelho, tela de conclusão com XP.
 *
 * Todos os exercícios passam pelo mesmo renderer (PassoComponents).
 * O questionário antigo (fallback sem script) foi convertido em passos.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { animate, motion, useReducedMotion } from "framer-motion";
import confetti from "canvas-confetti";
import { X, Check, MicOff, VolumeX } from "lucide-react";
import { playAchievement } from "@/lib/streakFx";
import KwendiIcon from "@/components/icons/KwendiIcon";
import { useMissoes } from "@/hooks/useMissoes";
import { setSaldo, useSaldo, perderVida } from "@/hooks/useSaldo";
import { premiumAtivoStatic } from "@/contexts/PremiumContext";
import { useProgresso } from "@/hooks/useProgresso";
import { useInventario, dobradorXpAtivo } from "@/hooks/useInventario";
import { useOfensiva } from "@/hooks/useOfensiva";
import StreakOverlay from "@/components/StreakOverlay";
import { usePremium } from "@/contexts/PremiumContext";
import { toast } from "@/hooks/use-toast";
import { insertLessonEvent } from "@/lib/stats/events";
import { getLicao as getLicaoM1 } from "@/data/licoes/m1";
import { LICOES_BAU } from "@/data/licoes/baus";
import { Button } from "@/components/kwendi/Button";
import { Card } from "@/components/kwendi/Card";
import { ProgressBar } from "@/components/kwendi/ProgressBar";
import {
  AprenderPasso,
  DialogoPasso,
  EscutaPasso,
  TraduzirPUPasso,
  TraduzirUPPasso,
  MontarFrasePasso,
  EscreverPasso,
  FalarPasso,
  ConversaEscolhaPasso,
  EmparelharPasso,
  PreencherLacunaPasso,
  EscutaEscreverPasso,
  EscutaMontarPasso,
  PreencherLetrasPasso,
} from "@/components/licao/PassoComponents";
import type { DicaEscolha } from "@/components/licao/PassoComponents";
import type { Passo } from "@/data/licoes/tipos";
import { sfx } from "@/lib/sfx";

/**
 * Após cada passo "aprender" elegível, injeta um mini-exercício
 * "preencher_letras" para reforçar a grafia da palavra recém-aprendizada.
 * Regras: 3–24 chars, ≤3 palavras, esconde 1 vogal interior (fallback: letra interior).
 */
function expandirComEscrita(passos: Passo[]): Passo[] {
  const out: Passo[] = [];
  for (const p of passos) {
    out.push(p);
    if (p.tipo !== "aprender") continue;
    const gerado = gerarPreencherLetras(p.umbundu, p.pt);
    if (gerado) out.push(gerado);
  }
  return out;
}

function gerarPreencherLetras(u: string, pt: string): Passo | null {
  const raw = u.trim();
  if (raw.length < 3 || raw.length > 24) return null;
  const words = raw.split(/\s+/);
  if (words.length > 3) return null;
  // Escolhe a última palavra "alfabética" com ≥3 letras (excluindo pontuação).
  const clean = (w: string) => w.replace(/[.,!?;:'"()]/g, "");
  let targetIdx = -1;
  for (let i = words.length - 1; i >= 0; i--) {
    if (clean(words[i]).length >= 3) {
      targetIdx = i;
      break;
    }
  }
  if (targetIdx === -1) return null;
  const target = words[targetIdx];
  const chars = [...target];
  const isLetter = (c: string) => /[a-zA-ZãõÃÕáéíóúâêîôû]/.test(c);
  const isVowel = (c: string) => /[aeiouAEIOUãõÃÕáéíóúâêîôû]/.test(c);
  // Posições internas (não primeira, não última) que sejam letras.
  const interiores: number[] = [];
  for (let i = 1; i < chars.length - 1; i++) {
    if (isLetter(chars[i])) interiores.push(i);
  }
  if (interiores.length === 0) return null;
  // Preferir vogais internas; caso contrário qualquer letra interna.
  const vogaisInternas = interiores.filter((i) => isVowel(chars[i]));
  const candidatas = vogaisInternas.length > 0 ? vogaisInternas : interiores;
  const pick = candidatas[Math.floor(candidatas.length / 2)];
  const hidden = chars[pick];
  const newWordChars = [...chars];
  newWordChars[pick] = "_";
  const newWords = [...words];
  newWords[targetIdx] = newWordChars.join("");
  return {
    tipo: "preencher_letras",
    palavra: raw,
    pt,
    mascara: newWords.join(" "),
    letras: [hidden],
  };
}

/**
 * Se `semFala`/`semEscuta` estiverem ativas nesta sessão da lição, converte
 * passos de fala/escuta em equivalentes de escrita já existentes. Puramente
 * efêmero — vive só no estado local de `LessonScreen`.
 */
function transformarPasso(
  p: Passo,
  semFala: boolean,
  semEscuta: boolean,
): Passo {
  if (semFala && p.tipo === "falar") {
    return {
      tipo: "escrever",
      pergunta: `Escreve em Umbundu: "${p.pt}"`,
      resposta: p.frase,
    };
  }
  if (semEscuta && p.tipo === "escuta_escolha") {
    return {
      tipo: "traduzir_umbundu_pt",
      umbundu: p.audio,
      opcoes: p.opcoes,
      correta: p.correta,
    };
  }
  if (semEscuta && p.tipo === "escuta_escrever") {
    return {
      tipo: "escrever",
      pergunta: `Escreve em Umbundu: "${p.pt}"`,
      resposta: p.audio,
    };
  }
  if (semEscuta && p.tipo === "escuta_montar") {
    return {
      tipo: "montar_frase",
      pergunta: `Traduz para Umbundu: "${p.pt}"`,
      alvo: p.alvo,
      distratores: p.distratores,
    };
  }
  return p;
}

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

/** Controlo de dicas grátis diárias (5/dia). Persiste em localStorage. */
const DICAS_KEY = "kwendi_dicas_diarias_v1";
const DICAS_GRATIS_DIA = 5;
const DICA_CUSTO_DIAMANTES = 15;

function lerDicasHoje(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = localStorage.getItem(DICAS_KEY);
    if (!raw) return 0;
    const p = JSON.parse(raw) as { dia: string; usadas: number };
    const hoje = new Date().toDateString();
    return p.dia === hoje ? p.usadas : 0;
  } catch {
    return 0;
  }
}

function gravarDicaUsada(n: number) {
  const hoje = new Date().toDateString();
  localStorage.setItem(DICAS_KEY, JSON.stringify({ dia: hoje, usadas: n }));
}

/**
 * Exercícios antigos, usados só quando o id não corresponde a nenhuma lição
 * com script. Passam pelo mesmo renderer dos scripts (PassoComponents).
 */
const PASSOS_FALLBACK: Passo[] = [
  {
    tipo: "traduzir_pt_umbundu",
    pt: "Olá",
    opcoes: ["Wakolele", "Tualumba", "Cikoko", "Mola"],
    correta: 0,
  },
  {
    tipo: "traduzir_umbundu_pt",
    umbundu: "Tualumba ciwa",
    opcoes: ["Boa noite", "Bom dia", "Obrigado", "Como estás?"],
    correta: 1,
  },
  {
    tipo: "traduzir_pt_umbundu",
    pt: "Obrigado",
    opcoes: ["Cikoko", "Mola", "Akuenje", "Wakolele"],
    correta: 0,
  },
];

const CHIP =
  "inline-flex min-h-12 items-center gap-1.5 rounded-k-pill border-2 border-k-line bg-k-surface px-4 text-sm font-extrabold text-k-ink-muted shadow-[0_3px_0_hsl(var(--k-line))] transition-colors hover:text-k-ink active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper";

const CHIP_ATIVO =
  "inline-flex min-h-12 items-center gap-1.5 rounded-k-pill border-2 border-k-red-600 bg-k-red-50 px-4 text-sm font-extrabold text-k-red-700 shadow-[0_3px_0_hsl(var(--k-red-700))] active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper";

const LessonScreen = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const reduceMotion = useReducedMotion() ?? false;
  const { registrarAcao } = useMissoes();
  const { concluirSeccao } = useProgresso();
  const { registrarLicaoConcluida, perderVidaBackend } = useOfensiva();
  const { tempoRestante } = useInventario();
  const { ativo: premium } = usePremium();

  const licao = useMemo(
    () => (id ? LICOES_BAU[id] ?? getLicaoM1(id) : undefined),
    [id],
  );
  const passosExpandidos = useMemo<Passo[]>(
    () => (licao ? expandirComEscrita(licao.passos) : PASSOS_FALLBACK),
    [licao],
  );
  const total = passosExpandidos.length;

  const [index, setIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [done, setDone] = useState(false);
  const [dicaAtiva, setDicaAtiva] = useState(false);
  const [streakOverlay, setStreakOverlay] = useState<{
    aberto: boolean;
    modo: "acender" | "incrementar" | "manter-por-chama" | "quebrada" | "ja-hoje";
    nova: number;
    anterior: number;
  }>({ aberto: false, modo: "ja-hoje", nova: 0, anterior: 0 });
  const [dicasHoje, setDicasHoje] = useState<number>(() => lerDicasHoje());
  /**
   * Flags de acessibilidade específicas desta sessão da lição.
   * Não são persistidas: ao sair da lição (unmount) ou fechar a app
   * voltam ao padrão false, restaurando o fluxo normal de fala/escuta.
   */
  const [semFala, setSemFala] = useState(false);
  const [semEscuta, setSemEscuta] = useState(false);
  const { saldo } = useSaldo();
  const hearts = saldo.vidas + saldo.vidasExtra;

  // Regista quando a lição começou, para calcular duração e submeter em lesson_events.
  const startedAtRef = useRef<number>(Date.now());
  const wrongCountRef = useRef<number>(0);

  // Bloqueia a entrada na lição se já não houver vidas.
  useEffect(() => {
    if (hearts <= 0 && !done && !premiumAtivoStatic()) {
      toast({
        title: "Sem vidas",
        description: "Recupera vidas para continuar as lições.",
        variant: "destructive",
      });
      navigate("/home");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const dobradorMin = tempoRestante("dobrador-xp");
  const dobradorOn = dobradorMin !== null && dobradorMin > 0;

  const passoOriginal = passosExpandidos[index];
  const passo = passoOriginal
    ? transformarPasso(passoOriginal, semFala, semEscuta)
    : null;
  const passoEhFala = passoOriginal?.tipo === "falar";
  const passoEhEscuta =
    passoOriginal?.tipo === "escuta_escolha" ||
    passoOriginal?.tipo === "escuta_escrever" ||
    passoOriginal?.tipo === "escuta_montar";

  const ativarSemFala = () => {
    setSemFala(true);
    toast({
      title: "Modo escrita ativado",
      description:
        "Exercícios de fala viram escrita só nesta lição. Sair volta ao normal.",
    });
  };
  const ativarSemEscuta = () => {
    setSemEscuta(true);
    toast({
      title: "Modo escrita ativado",
      description:
        "Exercícios de escuta viram escrita só nesta lição. Sair volta ao normal.",
    });
  };
  const progress = total > 0 ? (index / total) * 100 : 0;

  const dicasRestantesGratis = premium
    ? Number.POSITIVE_INFINITY
    : Math.max(0, DICAS_GRATIS_DIA - dicasHoje);
  const podePagarDica = saldo.diamantes >= DICA_CUSTO_DIAMANTES;

  const usarDica = () => {
    if (dicaAtiva) return;
    if (premium) {
      setDicaAtiva(true);
      toast({
        title: "Dica desbloqueada",
        description: "Premium: dicas ilimitadas.",
      });
      return;
    }
    if (dicasRestantesGratis > 0) {
      const n = dicasHoje + 1;
      setDicasHoje(n);
      gravarDicaUsada(n);
      setDicaAtiva(true);
      toast({
        title: "Dica usada",
        description: `Restam ${DICAS_GRATIS_DIA - n} dicas grátis hoje.`,
      });
      return;
    }
    if (podePagarDica) {
      setSaldo((s) => ({ ...s, diamantes: s.diamantes - DICA_CUSTO_DIAMANTES }));
      setDicaAtiva(true);
      toast({
        title: "Dica desbloqueada",
        description: `−${DICA_CUSTO_DIAMANTES} diamantes.`,
      });
      return;
    }
    toast({
      title: "Sem dicas disponíveis",
      description: `Já usaste as ${DICAS_GRATIS_DIA} dicas grátis de hoje e não tens diamantes suficientes (${DICA_CUSTO_DIAMANTES}).`,
      variant: "destructive",
    });
  };

  // Dica só existe nos passos antigos (fallback); o script não tem dica.
  const dicaEscolha: DicaEscolha | undefined = licao
    ? undefined
    : {
        ativa: dicaAtiva,
        onUsar: usarDica,
        texto: dicaAtiva
          ? "Dica activa"
          : dicasRestantesGratis > 0
            ? `Ver dica · ${dicasRestantesGratis} grátis`
            : `Ver dica · ${DICA_CUSTO_DIAMANTES} diamantes`,
        titulo:
          dicasRestantesGratis > 0
            ? `${dicasRestantesGratis} dicas grátis hoje`
            : `Custa ${DICA_CUSTO_DIAMANTES} diamantes`,
      };

  // Ao concluir lição: registra ações e credita XP + diamantes
  useEffect(() => {
    if (!done) return;
    const dobrador = dobradorXpAtivo();
    const xp = correctCount * 4 * (dobrador ? 2 : 1);
    registrarAcao("licao_completa", 1);
    registrarAcao("minuto_pratica", 3);
    setSaldo((s) => ({
      ...s,
      xp: s.xp + xp,
      diamantes: s.diamantes + correctCount * 2,
    }));
    if (id) concluirSeccao(id);
    // Regista o evento para as estatísticas (heatmap, XP semanal, precisão).
    const duracao = Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000));
    const lessonEvent = insertLessonEvent({
      duracaoSeg: duracao,
      xpGanho: xp,
      acertos: correctCount,
      erros: wrongCountRef.current,
      licaoId: id ?? null,
    });
    // Sequência: aplica no servidor e mostra overlay.
    (async () => {
      await lessonEvent;
      const res = await registrarLicaoConcluida();
      if (!res) return;
      const anterior = res.ofensivaAnterior;
      const nova = res.ofensivaNova;
      const chamaUsada = res.chamasAnterior > res.chamasNova;
      let modo: "acender" | "incrementar" | "manter-por-chama" | "quebrada" | "ja-hoje";
      if (res.quebrada) modo = "quebrada";
      else if (!res.incrementou) modo = "ja-hoje";
      else if (chamaUsada) modo = "manter-por-chama";
      else if (anterior === 0) modo = "acender";
      else modo = "incrementar";
      setStreakOverlay({ aberto: true, modo, nova, anterior });
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  // Celebra a conclusão: som de conquista + confetti (desligado com reduce-motion).
  useEffect(() => {
    if (!done) return;
    playAchievement();
    if (reduceMotion) return;
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 },
      colors: CONFETTI_CORES,
    });
  }, [done, reduceMotion]);

  /* Avança para o próximo passo do script (usa Script). */
  const avancarScript = (certo: boolean, contaComoAcerto: boolean) => {
    setDicaAtiva(false);
    if (contaComoAcerto) {
      if (certo) {
        sfx.correto();
        setCorrectCount((c) => c + 1);
        registrarAcao("resposta_correta_seguida", 1);
        registrarAcao("palavra_traduzida", 1);
      } else {
        sfx.errado();
        perderVida();
        perderVidaBackend();
        wrongCountRef.current += 1;
      }
    }
    if (index + 1 >= total) {
      setDone(true);
      return;
    }
    setIndex((i) => i + 1);
  };

  if (done) {
    const dobrador = dobradorXpAtivo();
    const xp = correctCount * 4 * (dobrador ? 2 : 1);
    const precisao = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    return (
      <motion.div
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.2 }}
        className="app-shell app-shell--lesson k-paper-grain flex flex-col items-center justify-center px-6 py-8 text-center"
        style={{ minHeight: "100dvh" }}
      >
        <div className="mx-auto flex w-full max-w-sm flex-col items-center">
          <div className="relative mb-6 grid h-24 w-24 place-items-center">
            {!reduceMotion && (
              <motion.span
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-k-pill border-4 border-k-green-500"
                animate={{ scale: [1, 1.35], opacity: [0.55, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
              />
            )}
            <motion.div
              initial={reduceMotion ? false : { scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 420, damping: 16 }
              }
              className="grid h-24 w-24 place-items-center rounded-k-pill bg-k-green-500 text-k-green-800 shadow-[0_6px_0_hsl(var(--k-green-700))]"
            >
              <Check className="h-14 w-14" strokeWidth={4} aria-hidden />
            </motion.div>
          </div>
          <motion.h1
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 24, delay: 0.1 }}
            className="k-h1 mb-2 text-k-ink"
          >
            Lição completa!
          </motion.h1>
          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 24, delay: 0.16 }}
            className="k-body mb-8 text-k-ink-muted"
          >
            Acertaste {correctCount} de {total} perguntas.
          </motion.p>

          <div className="mb-8 grid w-full grid-cols-2 gap-3">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 22, delay: 0.24 }}
            >
              <Card className="border-2 border-k-line p-4 text-center shadow-[0_4px_0_hsl(var(--k-line))]">
                <p className="k-overline text-k-yellow-700">
                  XP ganho{dobrador ? " · ×2" : ""}
                </p>
                <p className="k-h2 k-num mt-1 text-k-ink">
                  <CountUp to={xp} reduce={reduceMotion} delay={0.45} />
                </p>
              </Card>
            </motion.div>
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 22, delay: 0.32 }}
            >
              <Card className="border-2 border-k-line p-4 text-center shadow-[0_4px_0_hsl(var(--k-line))]">
                <p className="k-overline text-k-red-700">Precisão</p>
                <p className="k-h2 k-num mt-1 text-k-ink">
                  <CountUp to={precisao} reduce={reduceMotion} delay={0.55} />%
                </p>
              </Card>
            </motion.div>
          </div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 24, delay: 0.4 }}
            className="w-full"
          >
            <Button block size="lg" variant="green" onClick={() => navigate("/home")}>
              Continuar
            </Button>
          </motion.div>
        </div>
        <StreakOverlay
          aberto={streakOverlay.aberto}
          modo={streakOverlay.modo}
          ofensivaNova={streakOverlay.nova}
          ofensivaAnterior={streakOverlay.anterior}
          onFechar={() => setStreakOverlay((s) => ({ ...s, aberto: false }))}
        />
      </motion.div>
    );
  }

  if (!passo) return null;

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.2 }}
      className="app-shell app-shell--lesson k-paper-grain flex flex-col px-5 py-4"
      style={{ minHeight: "100dvh" }}
    >
      <div className="mb-4 flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate("/home")}
          aria-label="Sair da lição"
          className="-ml-1 grid h-12 w-12 shrink-0 place-items-center rounded-k-pill text-k-ink-subtle transition-colors hover:bg-k-sunken hover:text-k-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper"
        >
          <X className="h-6 w-6" strokeWidth={2.5} aria-hidden />
        </button>
        <ProgressBar
          value={progress}
          tone="green"
          label={`Passo ${Math.min(index + 1, total)} de ${total}`}
          className="flex-1"
          trackClassName="h-4 border-2 border-k-line"
        />
        <div className="flex min-h-12 shrink-0 items-center gap-1.5 rounded-k-pill border-2 border-k-line bg-k-surface px-3 text-base font-extrabold text-k-red-700">
          <KwendiIcon name="coracao" className="h-5 w-5" />
          <span
            className="k-num text-k-red-700"
            aria-label={premium ? "Vidas ilimitadas" : `${hearts} vidas`}
          >
            {premium ? "∞" : hearts}
          </span>
        </div>
      </div>

      {/* Chips de acessibilidade da sessão (fala/escuta) + reforço de XP */}
      {(passoEhFala || passoEhEscuta || semFala || semEscuta || dobradorOn) && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {dobradorOn && (
            <span className="inline-flex min-h-12 items-center gap-1.5 rounded-k-pill border-2 border-k-yellow-500 bg-k-yellow-50 px-4 text-sm font-extrabold text-k-yellow-800">
              <KwendiIcon name="raioxp" className="h-5 w-5" />
              XP×2 · {dobradorMin} min
            </span>
          )}
          {passoEhFala && !semFala && (
            <button type="button" onClick={ativarSemFala} className={CHIP}>
              <MicOff className="h-4 w-4" aria-hidden />
              Não posso falar agora
            </button>
          )}
          {passoEhEscuta && !semEscuta && (
            <button type="button" onClick={ativarSemEscuta} className={CHIP}>
              <VolumeX className="h-4 w-4" aria-hidden />
              Não posso ouvir agora
            </button>
          )}
          {semFala && (
            <button
              type="button"
              onClick={() => setSemFala(false)}
              className={CHIP_ATIVO}
              title="Voltar aos exercícios de fala"
            >
              <MicOff className="h-4 w-4" aria-hidden />
              Modo escrita: fala · desligar
            </button>
          )}
          {semEscuta && (
            <button
              type="button"
              onClick={() => setSemEscuta(false)}
              className={CHIP_ATIVO}
              title="Voltar aos exercícios de escuta"
            >
              <VolumeX className="h-4 w-4" aria-hidden />
              Modo escrita: escuta · desligar
            </button>
          )}
        </div>
      )}

      <motion.div
        key={index}
        initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { type: "spring", stiffness: 300, damping: 26 }
        }
        className="flex flex-1 flex-col"
      >
        {passo.tipo === "aprender" && (
          <AprenderPasso passo={passo} onContinuar={() => avancarScript(true, false)} />
        )}
        {passo.tipo === "dialogo" && (
          <DialogoPasso passo={passo} onContinuar={() => avancarScript(true, false)} />
        )}
        {passo.tipo === "escuta_escolha" && (
          <EscutaPasso
            passo={passo}
            dica={dicaEscolha}
            onResolved={(c) => avancarScript(c, true)}
          />
        )}
        {passo.tipo === "traduzir_pt_umbundu" && (
          <TraduzirPUPasso
            passo={passo}
            dica={dicaEscolha}
            onResolved={(c) => avancarScript(c, true)}
          />
        )}
        {passo.tipo === "traduzir_umbundu_pt" && (
          <TraduzirUPPasso
            passo={passo}
            dica={dicaEscolha}
            onResolved={(c) => avancarScript(c, true)}
          />
        )}
        {passo.tipo === "montar_frase" && (
          <MontarFrasePasso passo={passo} onResolved={(c) => avancarScript(c, true)} />
        )}
        {passo.tipo === "escrever" && (
          <EscreverPasso passo={passo} onResolved={(c) => avancarScript(c, true)} />
        )}
        {passo.tipo === "falar" && (
          <FalarPasso passo={passo} onResolved={(c) => avancarScript(c, true)} />
        )}
        {passo.tipo === "conversa_escolha" && (
          <ConversaEscolhaPasso passo={passo} onResolved={(c) => avancarScript(c, true)} />
        )}
        {passo.tipo === "emparelhar" && (
          <EmparelharPasso passo={passo} onResolved={(c) => avancarScript(c, true)} />
        )}
        {passo.tipo === "preencher_lacuna" && (
          <PreencherLacunaPasso passo={passo} onResolved={(c) => avancarScript(c, true)} />
        )}
        {passo.tipo === "escuta_escrever" && (
          <EscutaEscreverPasso passo={passo} onResolved={(c) => avancarScript(c, true)} />
        )}
        {passo.tipo === "escuta_montar" && (
          <EscutaMontarPasso passo={passo} onResolved={(c) => avancarScript(c, true)} />
        )}
        {passo.tipo === "preencher_letras" && (
          <PreencherLetrasPasso passo={passo} onResolved={(c) => avancarScript(c, true)} />
        )}
      </motion.div>
    </motion.div>
  );
};

export default LessonScreen;
