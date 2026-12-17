/**
 * PassoComponents — renderiza cada tipo de passo de uma lição.
 * Cada componente recebe o passo já tipado e um callback onResolved(certo?)
 * que a LessonScreen usa para avançar / debitar vidas / contar XP.
 *
 * Regras de UI: tokens Kwendi (DESIGN.md), alvos de toque ≥ 48 dp, feedback
 * num espaço reservado (o CTA não mexe) e movimento respeita reduce-motion.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Volume2, Mic, Square, Check, X as XIcon, Loader2, RotateCcw, Lightbulb } from "lucide-react";
import type { Passo, Fala, Personagem } from "@/data/licoes/tipos";
import { normalizar } from "@/data/licoes/tipos";
import { cn } from "@/lib/utils";
import { Button } from "@/components/kwendi/Button";
import { Card } from "@/components/kwendi/Card";
import { PERSONAGENS } from "./personagens";
import PalavraTocavel from "./PalavraTocavel";
import { bumpStat, STATS } from "@/lib/stats";
import { falarKwendi } from "@/lib/kwendiVoice";
import { useAvaliacaoPronuncia } from "@/hooks/useAvaliacaoPronuncia";

function falar(texto: string) {
  void falarKwendi(texto, { contexto: "frase" });
}

/** Split Umbundu string into tokens preserving punctuation for tocavel words. */
function tokens(s: string): { texto: string; palavra: string }[] {
  return s.split(/(\s+)/).map((tok) => ({
    texto: tok,
    palavra: tok.replace(/[.,;:!?]/g, ""),
  }));
}

/* -------------------- Partilhados -------------------- */

/** Dica opcional dos exercícios de escolha (usada pelos passos antigos). */
export type DicaEscolha = {
  ativa: boolean;
  onUsar: () => void;
  texto: string;
  titulo: string;
};

type EstadoOpcao = "idle" | "selected" | "correct" | "wrong" | "hint" | "done";

const OPCAO_BASE =
  "flex min-h-[3.5rem] w-full items-center justify-between gap-3 rounded-k-md border-2 px-4 py-4 text-left text-base font-extrabold transition-[background-color,border-color,box-shadow] duration-kfast ease-[var(--k-ease-standard)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper disabled:cursor-default motion-reduce:transition-none";

const OPCAO_ESTADO: Record<EstadoOpcao, string> = {
  idle: "border-k-line bg-k-surface text-k-ink shadow-[0_4px_0_hsl(var(--k-line))] hover:bg-k-paper",
  selected:
    "border-k-blue-500 bg-k-blue-50 text-k-blue-700 shadow-[0_4px_0_hsl(var(--k-blue-500))]",
  correct:
    "border-k-green-500 bg-k-green-50 text-k-green-800 shadow-[0_4px_0_hsl(var(--k-green-700))]",
  wrong:
    "border-k-red-600 bg-k-red-50 text-k-red-700 shadow-[0_4px_0_hsl(var(--k-red-700))]",
  hint: "border-k-yellow-500 bg-k-yellow-50 text-k-yellow-800 shadow-[0_4px_0_hsl(var(--k-yellow-700))]",
  done: "border-k-green-500 bg-k-green-50 text-k-green-800 shadow-[0_2px_0_hsl(var(--k-green-700))]",
};

function estadoOpcao({
  checked,
  isSel,
  isCorreta,
  dica,
}: {
  checked: boolean;
  isSel: boolean;
  isCorreta: boolean;
  dica?: boolean;
}): EstadoOpcao {
  if (checked && isCorreta) return "correct";
  if (checked && isSel) return "wrong";
  if (!checked && dica) return "hint";
  if (isSel) return "selected";
  return "idle";
}

const IconeEstado = ({ estado, reduce }: { estado: EstadoOpcao; reduce: boolean }) => {
  let icone: React.ReactNode = null;
  if (estado === "correct" || estado === "done") {
    icone = <Check className="h-5 w-5 shrink-0" strokeWidth={3} aria-hidden />;
  } else if (estado === "wrong") {
    icone = <XIcon className="h-5 w-5 shrink-0" strokeWidth={3} aria-hidden />;
  } else if (estado === "hint") {
    icone = <Lightbulb className="h-5 w-5 shrink-0" aria-hidden />;
  } else if (estado === "selected") {
    icone = <span className="h-2.5 w-2.5 shrink-0 rounded-k-pill bg-current" aria-hidden />;
  }
  if (!icone) return null;
  return (
    <motion.span
      key={estado}
      className="inline-flex shrink-0"
      initial={reduce ? false : { scale: 0, rotate: -20 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={
        reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 16 }
      }
    >
      {icone}
    </motion.span>
  );
};

const BotaoOpcao = ({
  estado,
  onClick,
  disabled,
  pressed,
  className,
  children,
}: {
  estado: EstadoOpcao;
  onClick: () => void;
  disabled?: boolean;
  pressed?: boolean;
  className?: string;
  children: React.ReactNode;
}) => {
  const reduce = useReducedMotion() ?? false;
  const animacao = reduce
    ? undefined
    : estado === "correct" || estado === "done"
      ? { scale: [1, 1.05, 1], x: 0 }
      : estado === "wrong"
        ? { x: [0, -8, 8, -6, 6, 0], scale: 1 }
        : { scale: 1, x: 0 };
  return (
    <motion.button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={pressed}
      whileTap={disabled || reduce ? undefined : { scale: 0.98, y: 3 }}
      animate={animacao}
      transition={{ duration: reduce ? 0 : 0.4 }}
      className={cn(OPCAO_BASE, OPCAO_ESTADO[estado], className)}
    >
      <span className="min-w-0 flex-1">{children}</span>
      <IconeEstado estado={estado} reduce={reduce} />
    </motion.button>
  );
};

type Tom = "certo" | "errado";

/** Banner de feedback grande, como o rodapé verde/vermelho do Duolingo. */
function FeedbackBanner({
  tom,
  children,
}: {
  tom: Tom;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion() ?? false;
  return (
    <motion.div
      key={tom}
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        reduce ? { duration: 0 } : { type: "spring", stiffness: 340, damping: 22 }
      }
      className="flex w-full items-center gap-3"
    >
      <motion.span
        initial={reduce ? false : { scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={
          reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 16 }
        }
        className={cn(
          "grid h-11 w-11 shrink-0 place-items-center rounded-k-pill",
          tom === "certo" ? "bg-k-green-500 text-k-green-800" : "bg-k-red-600 text-white",
        )}
        aria-hidden
      >
        {tom === "certo" ? (
          <Check className="h-6 w-6" strokeWidth={3.5} />
        ) : (
          <XIcon className="h-6 w-6" strokeWidth={3.5} />
        )}
      </motion.span>
      <p className="min-w-0 flex-1 text-base font-extrabold leading-snug">{children}</p>
    </motion.div>
  );
}

/**
 * Rodapé fixo de cada exercício: zona de feedback com altura reservada
 * (o CTA nunca mexe) e o botão principal na zona do polegar.
 */
function RodapePasso({
  tom,
  mensagem,
  reservar = false,
  children,
}: {
  tom?: Tom;
  mensagem?: React.ReactNode;
  reservar?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "sticky bottom-0 z-10 -mx-5 -mb-4 mt-auto self-stretch border-t-2 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-sm",
        tom === "certo"
          ? "border-k-green-500 bg-k-green-50/95"
          : tom === "errado"
            ? "border-k-red-600 bg-k-red-50/95"
            : "border-k-line bg-k-paper/95",
      )}
    >
      {(reservar || tom) && (
        <div aria-live="polite" className="mb-3 flex min-h-[4.5rem] items-center">
          {tom && mensagem && <FeedbackBanner tom={tom}>{mensagem}</FeedbackBanner>}
        </div>
      )}
      {children}
    </div>
  );
}

const AudioCircle = ({
  onClick,
  label = "Ouvir áudio",
  className,
}: {
  onClick: () => void;
  label?: string;
  className?: string;
}) => {
  const reduce = useReducedMotion() ?? false;
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={label}
      whileTap={reduce ? undefined : { scale: 0.94, y: 4 }}
      whileHover={reduce ? undefined : { y: -2 }}
      className={cn(
        "grid h-24 w-24 shrink-0 place-items-center rounded-k-pill bg-k-blue-500 text-k-blue-700 shadow-[0_6px_0_hsl(var(--k-blue-700))]",
        "transition-[box-shadow] duration-kfast ease-[var(--k-ease-standard)] hover:brightness-95 active:shadow-none",
        "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper",
        className,
      )}
    >
      <Volume2 className="h-12 w-12" aria-hidden />
    </motion.button>
  );
};

const OuvirLink = ({
  onClick,
  children = "Ouvir",
  className,
}: {
  onClick: () => void;
  children?: React.ReactNode;
  className?: string;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      "inline-flex min-h-12 items-center gap-1.5 rounded-k-sm px-1 text-sm font-extrabold text-k-blue-700 hover:underline",
      "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper",
      className,
    )}
  >
    <Volume2 className="h-4 w-4 shrink-0" aria-hidden />
    {children}
  </button>
);

const OuvirPill = ({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) => {
  const reduce = useReducedMotion() ?? false;
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={reduce ? undefined : { scale: 0.96, y: 3 }}
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-k-pill border-2 border-k-blue-500 bg-k-blue-50 px-5 text-sm font-extrabold text-k-blue-700 shadow-[0_4px_0_hsl(var(--k-blue-500))] hover:bg-k-surface focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper"
    >
      <Volume2 className="h-5 w-5" aria-hidden />
      {children}
    </motion.button>
  );
};

/* -------------------- Aprender palavra -------------------- */

export const AprenderPasso = ({
  passo,
  onContinuar,
}: {
  passo: Extract<Passo, { tipo: "aprender" }>;
  onContinuar: () => void;
}) => {
  const reduce = useReducedMotion() ?? false;
  return (
    <div className="flex flex-1 flex-col items-center text-center">
      <p className="mb-4 inline-flex items-center rounded-k-pill border-2 border-k-yellow-500 bg-k-yellow-50 px-4 py-1 k-overline text-k-yellow-800">
        Palavra nova
      </p>
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 24, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={
          reduce ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 20 }
        }
        className="mb-4 w-full"
      >
        <Card
          tone="raised"
          className="w-full border-2 border-k-line p-6 shadow-[0_5px_0_hsl(var(--k-line))]"
        >
          <p className="k-display text-k-ink leading-tight">{passo.umbundu}</p>
          <p className="k-h3 mt-2 text-k-ink-muted">{passo.pt}</p>
          {passo.exemplo && (
            <p className="k-body-sm mt-4 rounded-k-md bg-k-sunken px-3 py-2.5 italic text-k-ink-muted">
              {passo.exemplo}
            </p>
          )}
          <div className="mt-5 flex justify-center">
            <OuvirPill onClick={() => falar(passo.umbundu)}>Ouvir</OuvirPill>
          </div>
        </Card>
      </motion.div>
      <RodapePasso>
        <Button block size="lg" variant="green" onClick={onContinuar}>
          Entendi
        </Button>
      </RodapePasso>
    </div>
  );
};

/* -------------------- Diálogo -------------------- */

const FalaBalao = ({
  fala,
  invertido,
  delay = 0,
}: {
  fala: Fala;
  invertido: boolean;
  delay?: number;
}) => {
  const info = PERSONAGENS[fala.personagem];
  const reduce = useReducedMotion() ?? false;
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, x: invertido ? 20 : -20, y: 8 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={
        reduce
          ? { duration: 0 }
          : { type: "spring", stiffness: 340, damping: 24, delay }
      }
      className={cn("flex gap-2", invertido && "flex-row-reverse")}
    >
      {info.avatar ? (
        <img
          src={info.avatar}
          alt={info.nome}
          className="h-10 w-10 flex-shrink-0 rounded-k-pill border-2 border-k-line object-cover"
        />
      ) : (
        <div className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-k-pill bg-k-sunken text-xs font-extrabold text-k-ink-muted">
          {info.nome.slice(0, 2)}
        </div>
      )}
      <div className={cn("min-w-0 flex-1", invertido && "text-right")}>
        <p className="k-overline text-k-ink-subtle">{info.nome}</p>
        <div className="mt-1.5 inline-block rounded-k-lg border-2 border-k-line bg-k-surface px-4 py-3 text-left shadow-[0_4px_0_hsl(var(--k-line))]">
          <p className="text-base font-extrabold leading-snug text-k-ink">
            {tokens(fala.umbundu).map((t, i) =>
              t.palavra.trim() ? (
                <PalavraTocavel key={i} umbundu={t.palavra} texto={t.texto} />
              ) : (
                <span key={i}>{t.texto}</span>
              ),
            )}
          </p>
          <p className="mt-1 text-xs text-k-ink-muted">{fala.pt}</p>
          <OuvirLink onClick={() => falar(fala.umbundu)} />
        </div>
      </div>
    </motion.div>
  );
};

export const DialogoPasso = ({
  passo,
  onContinuar,
}: {
  passo: Extract<Passo, { tipo: "dialogo" }>;
  onContinuar: () => void;
}) => {
  const primeiro = passo.falas[0]?.personagem;
  return (
    <div className="flex flex-1 flex-col">
      <p className="mb-4 inline-flex items-center rounded-k-pill border-2 border-k-blue-500 bg-k-blue-50 px-4 py-1 k-overline text-k-blue-700">
        Diálogo
      </p>
      <div className="mb-4 space-y-4">
        {passo.falas.map((f, i) => (
          <FalaBalao
            key={i}
            fala={f}
            invertido={f.personagem !== primeiro}
            delay={i * 0.09}
          />
        ))}
      </div>
      <RodapePasso>
        <Button block size="lg" variant="green" onClick={onContinuar}>
          Continuar
        </Button>
      </RodapePasso>
    </div>
  );
};

/* -------------------- Base para exercícios de escolha -------------------- */

function EscolhaBase({
  header,
  prompt,
  opcoes,
  correta,
  onResolved,
  audio,
  dica,
}: {
  header: string;
  prompt: React.ReactNode;
  opcoes: string[];
  correta: number;
  onResolved: (certo: boolean) => void;
  audio?: string;
  dica?: DicaEscolha;
}) {
  const [sel, setSel] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);

  const verificar = () => {
    if (sel === null) return;
    setChecked(true);
  };

  const continuar = () => onResolved(sel === correta);
  const tom: Tom | undefined = checked ? (sel === correta ? "certo" : "errado") : undefined;

  return (
    <div className="flex flex-1 flex-col">
      <p className="k-h2 mb-3 text-center text-k-ink">{header}</p>
      {dica && !checked && (
        <div className="mb-3 flex justify-center">
          <button
            type="button"
            onClick={dica.onUsar}
            disabled={dica.ativa}
            title={dica.titulo}
            className="inline-flex min-h-12 items-center gap-1.5 rounded-k-pill border-2 border-k-yellow-500 bg-k-yellow-50 px-4 text-sm font-extrabold text-k-yellow-800 shadow-[0_3px_0_hsl(var(--k-yellow-700))] active:translate-y-0.5 active:shadow-none disabled:opacity-55 disabled:active:translate-y-0 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper"
          >
            <Lightbulb className="h-5 w-5" aria-hidden />
            {dica.texto}
          </button>
        </div>
      )}
      <div className="mb-5">{prompt}</div>
      {audio && <AudioCircle onClick={() => falar(audio)} className="mb-5 self-center" />}
      <div className="flex flex-col gap-3">
        {opcoes.map((o, i) => {
          const st = estadoOpcao({
            checked,
            isSel: sel === i,
            isCorreta: i === correta,
            dica: dica?.ativa && i === correta,
          });
          return (
            <BotaoOpcao
              key={i}
              estado={st}
              disabled={checked}
              onClick={() => setSel(i)}
              pressed={!checked ? sel === i : undefined}
            >
              {o}
            </BotaoOpcao>
          );
        })}
      </div>
      <RodapePasso
        tom={tom}
        mensagem={
          sel === correta ? "Boa! Resposta certa." : `Resposta correta: ${opcoes[correta]}`
        }
        reservar
      >
        <Button
          block
          size="lg"
          variant={tom === "errado" ? "primary" : "green"}
          disabled={sel === null}
          onClick={checked ? continuar : verificar}
        >
          {checked ? "Continuar" : "Verificar"}
        </Button>
      </RodapePasso>
    </div>
  );
}

/* -------------------- Escuta / Traduzir -------------------- */

export const EscutaPasso = ({
  passo,
  onResolved,
  dica,
}: {
  passo: Extract<Passo, { tipo: "escuta_escolha" }>;
  onResolved: (certo: boolean) => void;
  dica?: DicaEscolha;
}) => (
  <EscolhaBase
    header="Ouve e escolhe a tradução"
    prompt={
      <p className="text-center k-body text-k-ink-muted">
        Toca no áudio e escolhe o significado.
      </p>
    }
    opcoes={passo.opcoes}
    correta={passo.correta}
    onResolved={onResolved}
    audio={passo.audio}
    dica={dica}
  />
);

export const TraduzirPUPasso = ({
  passo,
  onResolved,
  dica,
}: {
  passo: Extract<Passo, { tipo: "traduzir_pt_umbundu" }>;
  onResolved: (certo: boolean) => void;
  dica?: DicaEscolha;
}) => (
  <EscolhaBase
    header="Traduz para Umbundu"
    prompt={<h2 className="k-display text-center text-k-ink leading-tight">“{passo.pt}”</h2>}
    opcoes={passo.opcoes}
    correta={passo.correta}
    onResolved={onResolved}
    dica={dica}
  />
);

export const TraduzirUPPasso = ({
  passo,
  onResolved,
  dica,
}: {
  passo: Extract<Passo, { tipo: "traduzir_umbundu_pt" }>;
  onResolved: (certo: boolean) => void;
  dica?: DicaEscolha;
}) => (
  <EscolhaBase
    header="O que significa?"
    prompt={
      <div className="text-center">
        <p className="k-h1 text-k-ink leading-snug">
          {tokens(passo.umbundu).map((t, i) =>
            t.palavra.trim() ? (
              <PalavraTocavel key={i} umbundu={t.palavra} texto={t.texto} />
            ) : (
              <span key={i}>{t.texto}</span>
            ),
          )}
        </p>
        <OuvirLink onClick={() => falar(passo.umbundu)} className="mt-2" />
      </div>
    }
    opcoes={passo.opcoes}
    correta={passo.correta}
    onResolved={onResolved}
    dica={dica}
  />
);

/* -------------------- Montar frase (word bank) -------------------- */

function MontarBancoPasso({
  header,
  prompt,
  audio,
  alvo,
  distratores,
  respostaErrada,
  onResolved,
}: {
  header: string;
  prompt?: React.ReactNode;
  audio?: string;
  alvo: string;
  distratores?: string[];
  respostaErrada: string;
  onResolved: (certo: boolean) => void;
}) {
  const reduce = useReducedMotion() ?? false;
  const banco = useMemo(() => {
    const arr = [...alvo.split(" "), ...(distratores ?? [])];
    return arr
      .map((p, i) => ({ id: i, palavra: p }))
      .sort(() => Math.random() - 0.5);
  }, [alvo, distratores]);

  const [escolhidos, setEscolhidos] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const construido = escolhidos
    .map((id) => banco.find((b) => b.id === id)!.palavra)
    .join(" ");
  const certo = normalizar(construido) === normalizar(alvo);

  const toggle = (id: number) => {
    if (checked) return;
    setEscolhidos((atual) =>
      atual.includes(id) ? atual.filter((x) => x !== id) : [...atual, id],
    );
  };

  return (
    <div className="flex flex-1 flex-col">
      <p className="k-h2 mb-3 text-center text-k-ink">{header}</p>
      <div className="mb-4">{prompt}</div>
      {audio && <AudioCircle onClick={() => falar(audio)} className="mb-4 self-center" />}
      <motion.div
        animate={
          reduce
            ? undefined
            : checked && !certo
              ? { x: [0, -8, 8, -6, 6, 0], scale: 1 }
              : checked && certo
                ? { scale: [1, 1.02, 1], x: 0 }
                : { x: 0, scale: 1 }
        }
        transition={{ duration: reduce ? 0 : 0.4 }}
        className={cn(
          "mb-4 flex min-h-[5rem] flex-wrap items-center gap-2 rounded-k-lg border-2 border-dashed p-3",
          checked
            ? certo
              ? "border-k-green-500 bg-k-green-50"
              : "border-k-red-600 bg-k-red-50"
            : "border-k-line bg-k-sunken",
        )}
      >
        {escolhidos.length === 0 && (
          <p className="text-sm text-k-ink-subtle">Toca nas palavras para montar…</p>
        )}
        <AnimatePresence initial={false}>
          {escolhidos.map((id) => (
            <motion.button
              key={id}
              layout={!reduce}
              type="button"
              disabled={checked}
              onClick={() => toggle(id)}
              initial={reduce ? false : { opacity: 0, scale: 0.7, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.7, y: 8 }}
              transition={
                reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 24 }
              }
              whileTap={reduce || checked ? undefined : { scale: 0.96, y: 2 }}
              className="inline-flex min-h-12 items-center rounded-k-md border-2 border-k-line bg-k-surface px-3.5 py-2.5 text-base font-extrabold text-k-ink shadow-[0_3px_0_hsl(var(--k-line))] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper disabled:shadow-none"
            >
              {banco.find((b) => b.id === id)!.palavra}
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>
      <div className="mb-2 flex flex-wrap gap-2">
        {banco.map((b) => {
          const usado = escolhidos.includes(b.id);
          return (
            <motion.button
              key={b.id}
              type="button"
              disabled={usado || checked}
              onClick={() => toggle(b.id)}
              whileTap={usado || checked || reduce ? undefined : { scale: 0.94, y: 2 }}
              whileHover={usado || checked || reduce ? undefined : { y: -2 }}
              className={cn(
                "inline-flex min-h-12 items-center rounded-k-md border-2 px-3.5 py-2.5 text-base font-extrabold transition-[background-color,box-shadow] duration-kfast ease-[var(--k-ease-standard)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper motion-reduce:transition-none",
                usado
                  ? "border-k-line bg-k-sunken text-k-ink-subtle shadow-none"
                  : "border-k-line bg-k-surface text-k-ink shadow-[0_3px_0_hsl(var(--k-line))] hover:bg-k-paper",
              )}
            >
              {b.palavra}
            </motion.button>
          );
        })}
      </div>
      <RodapePasso
        tom={checked ? (certo ? "certo" : "errado") : undefined}
        mensagem={certo ? "Boa! Resposta certa." : respostaErrada}
        reservar
      >
        <Button
          block
          size="lg"
          variant={checked && !certo ? "primary" : "green"}
          disabled={escolhidos.length === 0}
          onClick={() => (checked ? onResolved(certo) : setChecked(true))}
        >
          {checked ? "Continuar" : "Verificar"}
        </Button>
      </RodapePasso>
    </div>
  );
}

export const MontarFrasePasso = ({
  passo,
  onResolved,
}: {
  passo: Extract<Passo, { tipo: "montar_frase" }>;
  onResolved: (certo: boolean) => void;
}) => (
  <MontarBancoPasso
    header="Monta a frase"
    prompt={<p className="k-h3 text-center text-k-ink">{passo.pergunta}</p>}
    alvo={passo.alvo}
    distratores={passo.distratores}
    respostaErrada={`Resposta certa: ${passo.alvo}`}
    onResolved={onResolved}
  />
);

/* -------------------- Escrever livre -------------------- */

export const EscreverPasso = ({
  passo,
  onResolved,
}: {
  passo: Extract<Passo, { tipo: "escrever" }>;
  onResolved: (certo: boolean) => void;
}) => {
  const [valor, setValor] = useState("");
  const [checked, setChecked] = useState(false);
  const certo = normalizar(valor) === normalizar(passo.resposta);

  const tom: Tom | undefined = checked ? (certo ? "certo" : "errado") : undefined;

  return (
    <div className="flex flex-1 flex-col">
      <p className="k-h2 mb-3 text-center text-k-ink">Escreve em Umbundu</p>
      <p className="k-h3 mb-5 text-center text-k-ink">{passo.pergunta}</p>
      <input
        type="text"
        value={valor}
        disabled={checked}
        onChange={(e) => setValor(e.target.value)}
        placeholder="Escreve aqui…"
        aria-label="A tua resposta em Umbundu"
        className="input-duo min-h-[3.5rem] text-base font-bold"
      />
      <RodapePasso
        tom={tom}
        mensagem={certo ? "Certo!" : `Resposta esperada: ${passo.resposta}`}
        reservar
      >
        <Button
          block
          size="lg"
          variant={tom === "errado" ? "primary" : "green"}
          disabled={valor.trim().length === 0}
          onClick={() => (checked ? onResolved(certo) : setChecked(true))}
        >
          {checked ? "Continuar" : "Verificar"}
        </Button>
      </RodapePasso>
    </div>
  );
};

/* -------------------- Falar -------------------- */

export const FalarPasso = ({
  passo,
  onResolved,
}: {
  passo: Extract<Passo, { tipo: "falar" }>;
  onResolved: (certo: boolean) => void;
}) => {
  const { estado, resultado, iniciar, parar, limpar } = useAvaliacaoPronuncia();
  const reduce = useReducedMotion() ?? false;
  const gravando = estado === "a-ouvir";
  const aAvaliar = estado === "a-avaliar";
  const match = resultado?.score ?? null;

  const handleClique = () => {
    if (gravando) void parar();
    else if (estado === "idle" || estado === "pronto" || estado === "erro") {
      void iniciar(passo.frase);
      bumpStat(STATS.falaGravacoes);
    }
  };

  return (
    <div className="flex flex-1 flex-col items-center text-center">
      <p className="k-h2 mb-4 text-center text-k-ink">Repete em voz alta</p>
      <Card
        tone="raised"
        className="mb-5 w-full border-2 border-k-line p-5 shadow-[0_5px_0_hsl(var(--k-line))]"
      >
        <p className="k-h1 text-k-ink leading-tight">{passo.frase}</p>
        <p className="k-body mt-1 text-k-ink-muted">{passo.pt}</p>
        <OuvirLink onClick={() => falar(passo.frase)} className="mt-2">
          Ouvir modelo
        </OuvirLink>
      </Card>

      <div className="relative grid place-items-center">
        {gravando && !reduce && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-k-pill border-4 border-k-red-600"
            animate={{ scale: [1, 1.35], opacity: [0.55, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }}
          />
        )}
        <motion.button
          type="button"
          onClick={handleClique}
          disabled={aAvaliar}
          aria-label={gravando ? "Parar gravação" : "Gravar pronúncia"}
          whileTap={reduce ? undefined : { scale: 0.94, y: 3 }}
          animate={gravando && !reduce ? { scale: [1, 1.06, 1] } : { scale: 1 }}
          transition={gravando && !reduce ? { duration: 1.2, repeat: Infinity } : undefined}
          className={cn(
            "grid h-24 w-24 place-items-center rounded-k-pill transition-colors duration-kbase ease-[var(--k-ease-standard)] disabled:opacity-60",
            "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper",
            gravando
              ? "bg-k-red-600 text-white shadow-[0_6px_0_hsl(var(--k-red-700))]"
              : "bg-k-green-500 text-k-green-800 shadow-[0_6px_0_hsl(var(--k-green-700))]",
          )}
        >
          {aAvaliar ? (
            <Loader2 className="h-9 w-9 animate-spin motion-reduce:animate-none" aria-hidden />
          ) : gravando ? (
            <Square className="h-9 w-9" aria-hidden />
          ) : (
            <Mic className="h-10 w-10" aria-hidden />
          )}
        </motion.button>
      </div>

      {match !== null && (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.2 }}
          className="mt-5 w-full"
        >
          <Card tone="raised" className="border-2 border-k-line p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="k-overline text-k-ink-subtle">Semelhança</span>
              <div className="flex items-center gap-1">
                <span
                  className={cn(
                    "flex items-center gap-1 text-sm font-extrabold",
                    match >= 60 ? "text-k-green-800" : "text-k-red-700",
                  )}
                >
                  {match >= 60 ? (
                    <Check className="h-4 w-4" aria-hidden />
                  ) : (
                    <XIcon className="h-4 w-4" aria-hidden />
                  )}
                  {match}%
                </span>
                <button
                  type="button"
                  onClick={limpar}
                  aria-label="Recomeçar"
                  className="grid h-12 w-12 place-items-center rounded-k-md text-k-ink-muted hover:bg-k-sunken hover:text-k-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </div>
            <div className="h-3 overflow-hidden rounded-k-pill bg-k-sunken">
              <motion.div
                initial={false}
                animate={{ width: `${match}%` }}
                transition={{ duration: reduce ? 0 : 0.6 }}
                className={cn(
                  "h-full rounded-k-pill",
                  match >= 60 ? "bg-k-green-500" : "bg-k-red-600",
                )}
              />
            </div>
            {resultado?.transcricao && (
              <p className="k-caption mt-2 italic text-k-ink-muted">
                Ouvi: “{resultado.transcricao}”
              </p>
            )}
          </Card>
        </motion.div>
      )}

      <RodapePasso>
        <Button
          block
          size="lg"
          variant="green"
          disabled={match === null}
          onClick={() => onResolved((match ?? 0) >= 60)}
        >
          Continuar
        </Button>
      </RodapePasso>
    </div>
  );
};

/* -------------------- Conversa Escolha (Báu) -------------------- */

const AvatarCena = ({
  personagem,
  lado,
}: {
  personagem: Personagem;
  lado: "esq" | "dir";
}) => {
  const info = PERSONAGENS[personagem];
  const reduce = useReducedMotion() ?? false;
  const espelhar = lado === "dir";
  // Delay diferente por lado — evita piscar em sincronia.
  const blinkDelay = lado === "esq" ? 0.4 : 1.9;
  return (
    <div className="flex flex-col items-center">
      {info.cutout ? (
        <div
          className="relative"
          style={{
            height: 220,
            transform: espelhar ? "scaleX(-1)" : undefined,
          }}
        >
          <img
            src={info.cutout}
            alt={info.nome}
            className="h-full w-auto select-none object-contain"
            draggable={false}
          />
          {info.cutoutBlink && !reduce && (
            <motion.img
              src={info.cutoutBlink}
              alt=""
              aria-hidden
              className="pointer-events-none absolute inset-0 h-full w-auto select-none object-contain"
              draggable={false}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0, 1, 1, 0, 0] }}
              transition={{
                duration: 3.6,
                times: [0, 0.92, 0.94, 0.98, 1, 1],
                repeat: Infinity,
                delay: blinkDelay,
                ease: "linear",
              }}
            />
          )}
        </div>
      ) : info.avatar ? (
        <img
          src={info.avatar}
          alt={info.nome}
          className="h-24 w-24 rounded-k-pill border-[3px] border-k-surface object-cover shadow-k-rest"
          style={{ transform: espelhar ? "scaleX(-1)" : undefined }}
        />
      ) : (
        <div className="grid h-24 w-24 place-items-center rounded-k-pill bg-k-sunken text-lg font-extrabold text-k-ink-muted">
          {info.nome.slice(0, 2)}
        </div>
      )}
      <span className="k-overline mt-2 text-k-ink-subtle">{info.nome}</span>
    </div>
  );
};

export const ConversaEscolhaPasso = ({
  passo,
  onResolved,
}: {
  passo: Extract<Passo, { tipo: "conversa_escolha" }>;
  onResolved: (certo: boolean) => void;
}) => {
  const [sel, setSel] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const reduce = useReducedMotion() ?? false;

  // Cinto-e-suspensórios: se o pai reutilizar a instância entre passos,
  // ainda assim reseta o estado quando o passo muda.
  useEffect(() => {
    setSel(null);
    setChecked(false);
  }, [passo]);

  return (
    <div className="flex flex-1 flex-col -mx-5 -mb-4 overflow-hidden bg-k-surface">
      <p className="k-overline pt-4 text-center text-k-ink-subtle">
        Cena · Responde como {PERSONAGENS[passo.eu].nome}
      </p>

      {/* Palco: NPC à esquerda, eu à direita, balão da NPC entre elas */}
      <div className="flex-1 px-4 pb-2 pt-20">
        <div className="flex items-end justify-center gap-6">
          <div className="relative">
            <AvatarCena personagem={passo.npc} lado="esq" />
          </div>
          <div className="relative">
            <AnimatePresence>
              {sel === null && !checked && (
                <motion.div
                  key="pensa"
                  initial={reduce ? false : { opacity: 0, scale: 0.6, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
                  transition={{ duration: reduce ? 0 : 0.2 }}
                  className="pointer-events-none absolute -right-4 -top-16 z-10"
                >
                  <svg viewBox="0 0 120 80" style={{ width: 100, height: 66 }} aria-hidden>
                    {/* bolhinhas descendo para a cabeça (canto inf-esquerdo) */}
                    <circle cx="24" cy="72" r="3.5" fill="hsl(var(--k-surface))" stroke="hsl(var(--k-ink))" strokeWidth="2" />
                    <circle cx="32" cy="64" r="5" fill="hsl(var(--k-surface))" stroke="hsl(var(--k-ink))" strokeWidth="2" />
                    {/* nuvem */}
                    <path
                      d="M 30 50 C 15 50, 12 34, 28 30 C 26 16, 46 12, 55 24 C 62 12, 88 16, 90 32 C 106 34, 108 52, 92 54 C 92 66, 70 68, 60 60 C 52 68, 32 64, 30 50 Z"
                      fill="hsl(var(--k-surface))"
                      stroke="hsl(var(--k-ink))"
                      strokeWidth="2.5"
                    />
                    {[0, 1, 2].map((i) => (
                      <motion.circle
                        key={i}
                        cx={42 + i * 14}
                        cy={38}
                        r="4"
                        fill="hsl(var(--k-red-700))"
                        animate={reduce ? undefined : { cy: [38, 30, 38] }}
                        transition={
                          reduce
                            ? undefined
                            : {
                                duration: 1.1,
                                repeat: Infinity,
                                delay: i * 0.18,
                                ease: "easeInOut",
                              }
                        }
                      />
                    ))}
                  </svg>
                </motion.div>
              )}
            </AnimatePresence>
            <AvatarCena personagem={passo.eu} lado="dir" />
          </div>
        </div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.2 }}
          className="relative mt-4 rounded-k-lg border-2 border-k-line bg-k-surface p-4 shadow-[0_4px_0_hsl(var(--k-line))]"
        >
          <p className="k-h3 leading-snug text-k-ink">
            {passo.pergunta.umbundu
              .split(/(\s+)/)
              .map((tok, i) =>
                tok.trim() ? (
                  <PalavraTocavel
                    key={i}
                    umbundu={tok.replace(/[.,;:!?]/g, "")}
                    texto={tok}
                  />
                ) : (
                  <span key={i}>{tok}</span>
                ),
              )}
          </p>
          <p className="mt-1 text-xs text-k-ink-muted">{passo.pergunta.pt}</p>
          <OuvirLink onClick={() => falar(passo.pergunta.umbundu)} />
          <div className="absolute -bottom-2 left-8 h-4 w-4 rotate-45 border-b-2 border-r-2 border-k-line bg-k-surface" />
        </motion.div>
      </div>

      {/* Opções */}
      <div className="flex flex-col gap-3 border-t-2 border-k-line bg-k-surface px-4 pb-4 pt-3">
        <p className="k-overline text-k-ink-subtle">A tua resposta</p>
        {passo.opcoes.map((op, i) => {
          const st = estadoOpcao({
            checked,
            isSel: sel === i,
            isCorreta: i === passo.correta,
          });
          return (
            <BotaoOpcao
              key={i}
              estado={st}
              disabled={checked}
              onClick={() => setSel(i)}
              pressed={!checked ? sel === i : undefined}
            >
              <span className="block font-extrabold">{op.umbundu}</span>
              <span className="block text-sm text-k-ink-muted">{op.pt}</span>
            </BotaoOpcao>
          );
        })}
        <div aria-live="polite" className="flex min-h-[4.5rem] items-center">
          {checked && (
            <FeedbackBanner tom={sel === passo.correta ? "certo" : "errado"}>
              {sel === passo.correta
                ? "Boa! Resposta certa."
                : `Resposta correta: ${passo.opcoes[passo.correta].umbundu}`}
            </FeedbackBanner>
          )}
        </div>
        <Button
          block
          size="lg"
          variant={checked && sel !== passo.correta ? "primary" : "green"}
          disabled={sel === null}
          onClick={() =>
            checked ? onResolved(sel === passo.correta) : setChecked(true)
          }
        >
          {checked ? "Continuar" : "Responder"}
        </Button>
      </div>
    </div>
  );
};

/* -------------------- Emparelhar pares -------------------- */

export const EmparelharPasso = ({
  passo,
  onResolved,
}: {
  passo: Extract<Passo, { tipo: "emparelhar" }>;
  onResolved: (certo: boolean) => void;
}) => {
  // Baralha cada coluna independentemente.
  const colA = useMemo(
    () =>
      passo.pares
        .map((p, i) => ({ id: i, texto: p.umbundu, lado: "u" as const }))
        .sort(() => Math.random() - 0.5),
    [passo.pares],
  );
  const colB = useMemo(
    () =>
      passo.pares
        .map((p, i) => ({ id: i, texto: p.pt, lado: "p" as const }))
        .sort(() => Math.random() - 0.5),
    [passo.pares],
  );

  const [selA, setSelA] = useState<number | null>(null);
  const [selB, setSelB] = useState<number | null>(null);
  const [feitos, setFeitos] = useState<Set<number>>(new Set());
  const [errosLocais, setErros] = useState(0);
  const [flashErro, setFlashErro] = useState(false);

  const tentar = (a: number, b: number) => {
    if (a === b) {
      setFeitos((s) => new Set(s).add(a));
      setSelA(null);
      setSelB(null);
      if (feitos.size + 1 === passo.pares.length) {
        setTimeout(() => onResolved(errosLocais === 0), 400);
      }
    } else {
      setErros((n) => n + 1);
      setFlashErro(true);
      setTimeout(() => {
        setSelA(null);
        setSelB(null);
        setFlashErro(false);
      }, 500);
    }
  };

  const clicar = (lado: "u" | "p", id: number) => {
    if (feitos.has(id) && (lado === "u" ? selA : selB) === id) return;
    if (lado === "u") {
      setSelA(id);
      if (selB !== null) tentar(id, selB);
    } else {
      setSelB(id);
      if (selA !== null) tentar(selA, id);
    }
  };

  type ColItem = { id: number; texto: string; lado: "u" | "p" };
  const renderCol = (col: ColItem[], sel: number | null, lado: "u" | "p") => (
    <div className="flex flex-1 flex-col gap-3">
      {col.map((it) => {
        const done = feitos.has(it.id);
        const isSel = sel === it.id && !done;
        const st: EstadoOpcao = done
          ? "done"
          : isSel
            ? flashErro
              ? "wrong"
              : "selected"
            : "idle";
        return (
          <BotaoOpcao
            key={it.id}
            estado={st}
            disabled={done}
            onClick={() => clicar(lado, it.id)}
            className="justify-center px-3 text-center"
          >
            <span className="block w-full text-center">{it.texto}</span>
          </BotaoOpcao>
        );
      })}
    </div>
  );

  return (
    <div className="flex flex-1 flex-col">
      <p className="k-h2 mb-3 text-center text-k-ink">Emparelha os pares</p>
      <p className="mb-5 text-center k-body text-k-ink-muted">
        Toca em cada palavra e no seu significado.
      </p>
      <div className="flex flex-1 gap-3">
        {renderCol(colA, selA, "u")}
        {renderCol(colB, selB, "p")}
      </div>
      <div aria-live="polite" className="mt-4 flex min-h-[4.5rem] items-center">
        {feitos.size === passo.pares.length && (
          <FeedbackBanner tom="certo">
            Tudo certo! {errosLocais > 0 && `(${errosLocais} tentativas erradas)`}
          </FeedbackBanner>
        )}
      </div>
    </div>
  );
};

/* -------------------- Preencher lacuna -------------------- */

export const PreencherLacunaPasso = ({
  passo,
  onResolved,
}: {
  passo: Extract<Passo, { tipo: "preencher_lacuna" }>;
  onResolved: (certo: boolean) => void;
}) => {
  const [sel, setSel] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const reduce = useReducedMotion() ?? false;
  const partes = passo.frase.split("___");

  const tom: Tom | undefined = checked ? (sel === passo.correta ? "certo" : "errado") : undefined;

  return (
    <div className="flex flex-1 flex-col">
      <p className="k-h2 mb-4 text-center text-k-ink">Preenche a lacuna</p>
      <div className="mb-5 rounded-k-lg border-2 border-k-line bg-k-surface px-5 py-5 text-center shadow-[0_4px_0_hsl(var(--k-line))]">
        <p className="k-h2 leading-snug text-k-ink">
          {partes[0]}
          {sel === null ? (
            <span className="mx-1 inline-block rounded-k-md border-2 border-dashed border-k-line bg-k-sunken px-4 py-0.5">
              &nbsp;&nbsp;&nbsp;
            </span>
          ) : (
            <motion.span
              key={sel}
              initial={reduce ? false : { opacity: 0, scale: 0.7, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={
                reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 20 }
              }
              className={cn(
                "mx-1 inline-block rounded-k-md border-2 px-2 font-extrabold",
                checked
                  ? sel === passo.correta
                    ? "border-k-green-500 bg-k-green-50 text-k-green-800"
                    : "border-k-red-600 bg-k-red-50 text-k-red-700"
                  : "border-k-blue-500 bg-k-blue-50 text-k-blue-700",
              )}
            >
              {passo.opcoes[sel]}
            </motion.span>
          )}
          {partes[1]}
        </p>
        <p className="k-body-sm mt-2 text-k-ink-muted">{passo.pt}</p>
      </div>
      <div className="flex flex-col gap-3">
        {passo.opcoes.map((o, i) => {
          const st = estadoOpcao({
            checked,
            isSel: sel === i,
            isCorreta: i === passo.correta,
          });
          return (
            <BotaoOpcao
              key={i}
              estado={st}
              disabled={checked}
              onClick={() => setSel(i)}
              pressed={!checked ? sel === i : undefined}
            >
              {o}
            </BotaoOpcao>
          );
        })}
      </div>
      <RodapePasso
        tom={tom}
        mensagem={
          sel === passo.correta
            ? "Boa! Resposta certa."
            : `Resposta correta: ${passo.opcoes[passo.correta]}`
        }
        reservar
      >
        <Button
          block
          size="lg"
          variant={tom === "errado" ? "primary" : "green"}
          disabled={sel === null}
          onClick={() =>
            checked ? onResolved(sel === passo.correta) : setChecked(true)
          }
        >
          {checked ? "Continuar" : "Verificar"}
        </Button>
      </RodapePasso>
    </div>
  );
};

/* -------------------- Escuta + escrever livre -------------------- */

export const EscutaEscreverPasso = ({
  passo,
  onResolved,
}: {
  passo: Extract<Passo, { tipo: "escuta_escrever" }>;
  onResolved: (certo: boolean) => void;
}) => {
  const [valor, setValor] = useState("");
  const [checked, setChecked] = useState(false);
  const certo = normalizar(valor) === normalizar(passo.audio);

  const tom: Tom | undefined = checked ? (certo ? "certo" : "errado") : undefined;

  return (
    <div className="flex flex-1 flex-col">
      <p className="k-h2 mb-4 text-center text-k-ink">Ouve e escreve em Umbundu</p>
      <AudioCircle onClick={() => falar(passo.audio)} className="mb-5 self-center" />
      <input
        type="text"
        value={valor}
        disabled={checked}
        onChange={(e) => setValor(e.target.value)}
        placeholder="Escreve o que ouviste…"
        aria-label="Escreve o que ouviste em Umbundu"
        className="input-duo min-h-[3.5rem] text-base font-bold"
      />
      <RodapePasso
        tom={tom}
        mensagem={certo ? `Certo! “${passo.pt}”` : `Era: ${passo.audio}`}
        reservar
      >
        <Button
          block
          size="lg"
          variant={tom === "errado" ? "primary" : "green"}
          disabled={valor.trim().length === 0}
          onClick={() => (checked ? onResolved(certo) : setChecked(true))}
        >
          {checked ? "Continuar" : "Verificar"}
        </Button>
      </RodapePasso>
    </div>
  );
};

/* -------------------- Escuta + montar (tap what you hear) -------------------- */

export const EscutaMontarPasso = ({
  passo,
  onResolved,
}: {
  passo: Extract<Passo, { tipo: "escuta_montar" }>;
  onResolved: (certo: boolean) => void;
}) => (
  <MontarBancoPasso
    header="Ouve e monta a frase"
    audio={passo.audio}
    alvo={passo.alvo}
    distratores={passo.distratores}
    respostaErrada={`Era: ${passo.alvo} — “${passo.pt}”`}
    onResolved={onResolved}
  />
);

/* -------------------- Preencher letras (mini escrita pós-aprender) -------- */

export const PreencherLetrasPasso = ({
  passo,
  onResolved,
}: {
  passo: Extract<Passo, { tipo: "preencher_letras" }>;
  onResolved: (certo: boolean) => void;
}) => {
  const chars = useMemo(() => [...passo.mascara], [passo.mascara]);
  const reduce = useReducedMotion() ?? false;
  const numBlanks = passo.letras.length;
  const [values, setValues] = useState<string[]>(() => Array(numBlanks).fill(""));
  const [checked, setChecked] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const cheio = values.every((v) => v.trim().length > 0);
  const certo =
    cheio &&
    values.every(
      (v, i) => normalizar(v) === normalizar(passo.letras[i] ?? ""),
    );

  const setLetra = (idx: number, val: string) => {
    const letra = val.slice(-1);
    setValues((prev) => {
      const next = [...prev];
      next[idx] = letra;
      return next;
    });
    if (letra && idx + 1 < numBlanks) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKey = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !values[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
    if (e.key === "Enter") {
      if (checked) onResolved(certo);
      else if (cheio) setChecked(true);
    }
  };

  let blankIdx = -1;
  return (
    <div className="flex flex-1 flex-col">
      <p className="k-h2 mb-3 text-center text-k-ink">Preenche a letra que falta</p>
      <p className="k-body mb-3 text-center text-k-ink-muted">“{passo.pt}”</p>
      <div className="mb-5 flex justify-center">
        <OuvirPill onClick={() => falar(passo.palavra)}>Ouvir palavra</OuvirPill>
      </div>
      <div className="k-h2 mb-5 flex flex-wrap items-center justify-center gap-2 text-k-ink">
        {chars.map((c, i) => {
          if (c === "_") {
            blankIdx++;
            const idx = blankIdx;
            const v = values[idx] ?? "";
            const showWrong =
              checked && normalizar(v) !== normalizar(passo.letras[idx] ?? "");
            const showOk = checked && !showWrong;
            return (
              <motion.span
                key={i}
                className="inline-flex"
                animate={
                  reduce
                    ? undefined
                    : showWrong
                      ? { x: [0, -6, 6, -4, 4, 0] }
                      : showOk
                        ? { scale: [1, 1.14, 1], x: 0 }
                        : { x: 0, scale: 1 }
                }
                transition={{ duration: reduce ? 0 : 0.4 }}
              >
                <input
                  ref={(el) => {
                    inputRefs.current[idx] = el;
                  }}
                  value={v}
                  disabled={checked}
                  onChange={(e) => setLetra(idx, e.target.value)}
                  onKeyDown={(e) => handleKey(idx, e)}
                  maxLength={1}
                  inputMode="text"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  aria-label={`Letra ${idx + 1}`}
                  className={cn(
                    "k-h2 h-14 w-14 rounded-k-md border-2 text-center outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper",
                    showOk
                      ? "border-k-green-500 bg-k-green-50 text-k-green-800"
                      : showWrong
                        ? "border-k-red-600 bg-k-red-50 text-k-red-700"
                        : "border-k-line bg-k-surface text-k-ink shadow-[0_3px_0_hsl(var(--k-line))]",
                  )}
                />
              </motion.span>
            );
          }
          if (/\s/.test(c)) return <span key={i} className="w-2" />;
          return (
            <span
              key={i}
              className="inline-flex h-14 w-11 items-center justify-center rounded-k-md bg-k-sunken text-k-ink"
            >
              {c}
            </span>
          );
        })}
      </div>
      <RodapePasso
        tom={checked ? (certo ? "certo" : "errado") : undefined}
        mensagem={
          certo ? (
            "Boa! É mesmo assim."
          ) : (
            <>
              Palavra certa: <span className="font-extrabold">{passo.palavra}</span>
            </>
          )
        }
        reservar
      >
        <Button
          block
          size="lg"
          variant={checked && !certo ? "primary" : "green"}
          disabled={!cheio}
          onClick={() => (checked ? onResolved(certo) : setChecked(true))}
        >
          {checked ? "Continuar" : "Verificar"}
        </Button>
      </RodapePasso>
    </div>
  );
};
