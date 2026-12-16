/**
 * SecaoScreen.tsx — Fala / Escuta / Palavras / Alfabeto.
 * Chega aqui a partir do Perfil (e do Dicionário/Caderno).
 * Tokens Kwendi, ícones reais, alvos de 48 dp.
 */
import { motion, useReducedMotion } from "framer-motion";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Mic, Ear, Type, AudioLines, Volume2, Puzzle, Music2, Link2, HandHelping, Quote, Languages } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState } from "react";
import BottomNav from "@/components/BottomNav";
import { DICIONARIO } from "@/data/dicionario";
import { bumpStat, STATS } from "@/lib/stats";
import { falarKwendi } from "@/lib/kwendiVoice";
import { corIcone } from "@/lib/lojaCor";

const BTN_VOLTAR =
  "grid h-12 w-12 shrink-0 place-items-center rounded-k-md border-2 border-k-line bg-k-surface text-k-ink shadow-[0_3px_0_hsl(var(--k-line))] transition-[transform,box-shadow,background-color] duration-kfast hover:bg-k-paper active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper motion-reduce:transition-none motion-reduce:active:translate-y-0";

const config: Record<
  string,
  { title: string; subtitle: string; tint: string; ink: string; Icon: typeof Mic }
> = {
  fala: {
    title: "Fala",
    subtitle: "Pratica a tua pronúncia em Umbundu.",
    tint: "bg-k-red-50",
    ink: "text-k-red-700",
    Icon: Mic,
  },
  escuta: {
    title: "Escuta",
    subtitle: "Treina o ouvido com áudios de falantes nativos.",
    tint: "bg-k-blue-50",
    ink: "text-k-blue-700",
    Icon: Ear,
  },
  palavras: {
    title: "Palavras",
    subtitle: "Aprende e revê o teu vocabulário.",
    tint: "bg-k-yellow-50",
    ink: "text-k-yellow-700",
    Icon: Type,
  },
  alfabeto: {
    title: "Alfabeto / Pronúncia",
    subtitle: "Sons, sílabas e regras do Umbundu.",
    tint: "bg-k-brown-50",
    ink: "text-k-brown-700",
    Icon: AudioLines,
  },
};

const SecaoScreen = () => {
  const { tipo } = useParams<{ tipo: string }>();
  const navigate = useNavigate();
  const reduce = useReducedMotion() ?? false;

  if (tipo === "alfabeto") return <AlfabetoView onVoltar={() => navigate(-1)} />;

  const data = (tipo && config[tipo]) || {
    title: "Secção",
    subtitle: "",
    tint: "bg-k-red-50",
    ink: "text-k-red-700",
    Icon: Mic,
  };
  const { Icon } = data;

  return (
    <motion.div
      className="app-shell k-paper-grain relative"
      style={{ minHeight: "100dvh" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      <div className="px-5 pb-32 pt-5">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className={`${BTN_VOLTAR} mb-4`}
          aria-label="Voltar"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={2.5} aria-hidden />
        </button>

        <h1 className="k-h1 text-k-ink">{data.title}</h1>
        <p className="k-body mt-1 text-k-ink-muted">{data.subtitle}</p>

        <div className="mt-8 rounded-k-lg border-2 border-k-line bg-k-surface px-6 py-8 text-center shadow-[0_4px_0_hsl(var(--k-line))]">
          <div
            className={`mx-auto mb-4 grid h-24 w-24 place-items-center rounded-k-pill border-2 border-k-line shadow-[0_4px_0_hsl(var(--k-line))] ${data.tint} ${data.ink}`}
          >
            <Icon className="h-12 w-12" strokeWidth={2.5} aria-hidden />
          </div>
          <p className="k-h3 text-k-ink">Em breve</p>
          <p className="k-body-sm mx-auto mt-1 max-w-xs text-k-ink-muted">
            Estamos a preparar exercícios específicos para esta secção.
          </p>
        </div>
      </div>
      <BottomNav />
    </motion.div>
  );
};

export default SecaoScreen;

/* =====================================================================
   Alfabeto / Fonética / Fonologia do Umbundu
   Reaproveita conhecimento do livro de referência (Wambu Kalunga, etc.)
   ===================================================================== */

/** Alfabeto umbundu (24 letras) na ordem apresentada no material de referência.
 *  Cada entrada tem a letra/dígrafo e a sua leitura em português. */
const LETRAS: { letra: string; leitura: string }[] = [
  { letra: "A",  leitura: "a"    },
  { letra: "MB", leitura: "mbê"  },
  { letra: "C",  leitura: "tchê" },
  { letra: "ND", leitura: "ndê"  },
  { letra: "E",  leitura: "ê"    },
  { letra: "F",  leitura: "fê"   },
  { letra: "H",  leitura: "hê"   },
  { letra: "I",  leitura: "i"    },
  { letra: "NJ", leitura: "njê"  },
  { letra: "K",  leitura: "kê"   },
  { letra: "L",  leitura: "lê"   },
  { letra: "M",  leitura: "mê"   },
  { letra: "N",  leitura: "nê"   },
  { letra: "NY", leitura: "nhê"  },
  { letra: "NG", leitura: "nguê" },
  { letra: "ÑG", leitura: "ñg"   },
  { letra: "O",  leitura: "o"    },
  { letra: "P",  leitura: "pê"   },
  { letra: "S",  leitura: "sê"   },
  { letra: "T",  leitura: "tê"   },
  { letra: "U",  leitura: "uê"   },
  { letra: "V",  leitura: "vê"   },
  { letra: "Y",  leitura: "iê"   },
  { letra: "W",  leitura: "uê"   },
];

const CARDS: { titulo: string; texto: string; cor: string; Icon: LucideIcon }[] = [
  {
    titulo: "24 letras no total",
    texto:
      "O alfabeto umbundu é composto por 24 letras: 16 consoantes (MB, C, ND, F, H, K, L, M, N, NY, NG, ÑG, P, S, T, V), 5 vogais (A, E, I, O, U) e 2 semivogais (y, w).",
    cor: "5 84% 42%",
    Icon: Puzzle,
  },
  {
    titulo: "Dígrafos são uma só letra",
    texto:
      "MB, ND, NJ, NY, NG e ÑG são consoantes. Cada dígrafo corresponde a uma só letra, igual a si mesma e inseparável — não se separam na translineação.",
    cor: "25 90% 55%",
    Icon: Languages,
  },
  {
    titulo: "Vogais orais e nasais",
    texto:
      "As vogais dividem-se em orais e nasais. As nasais levam o til (~) e as orais não. Apenas as vogais (a) e (o) são acentuadas com til. Ex.: mãyi (mãe).",
    cor: "265 60% 55%",
    Icon: Music2,
  },
  {
    titulo: 'Prefixo "oku" no infinitivo',
    texto:
      "Todo verbo umbundu no infinitivo tem o prefixo oku. Ex.: okukala = ser/estar — oku indica o infinitivo, kal é o radical, e (a) é a desinência que muda conforme o tempo e o modo.",
    cor: "150 55% 38%",
    Icon: Link2,
  },
  {
    titulo: "Exemplos do dia-a-dia",
    texto:
      "Mãyi = mãe · Tate = pai · Ecelãla = oito · Ukwetu = companheiro. Repara como o til distingue as vogais nasais das orais.",
    cor: "330 75% 55%",
    Icon: HandHelping,
  },
  {
    titulo: "Sem alfabeto simples/composto",
    texto:
      "Um estudo filológico do próprio alfabeto conclui que não devemos analisá-lo em simples e composto tendo em conta o processo de translineação em português — cada letra é inseparável de si mesma.",
    cor: "28 55% 45%",
    Icon: Quote,
  },
];

const AlfabetoView = ({ onVoltar }: { onVoltar: () => void }) => {
  const reduce = useReducedMotion() ?? false;
  const [letraAtiva, setLetraAtiva] = useState<string | null>(null);
  const [escutadas, setEscutadas] = useState<Set<string>>(new Set());

  const falar = (txt: string) => {
    void falarKwendi(txt, { contexto: "vocab" });
  };

  const exemploDe = (letra: string) =>
    DICIONARIO.find((d) => d.umbundu.toLowerCase().startsWith(letra.toLowerCase()));

  const tocarLetra = (l: string) => {
    falar(l);
    setLetraAtiva((cur) => (cur === l ? null : l));
    if (!escutadas.has(l)) {
      bumpStat(STATS.alfabetoEscutas);
      setEscutadas((p) => new Set(p).add(l));
    }
  };

  return (
    <motion.div
      className="app-shell k-paper-grain relative"
      style={{ minHeight: "100dvh" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      <div className="px-5 pb-32 pt-5">
        <button
          type="button"
          onClick={onVoltar}
          aria-label="Voltar"
          className={`${BTN_VOLTAR} mb-4`}
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={2.5} aria-hidden />
        </button>
        <h1 className="k-h1 text-k-ink">Alfabeto Umbundu</h1>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <p className="k-body-sm text-k-ink-muted">
            Toca em cada letra para ouvir o som.
          </p>
          <span className="inline-flex items-center rounded-k-pill border-2 border-k-green-500 bg-k-green-50 px-2.5 py-0.5 k-caption font-extrabold text-k-green-800">
            <span className="k-num">{escutadas.size}/{LETRAS.length}</span>
          </span>
        </div>

        <div className="mt-5 grid grid-cols-5 gap-2">
          {LETRAS.map(({ letra, leitura }) => {
            const l = letra;
            const activa = letraAtiva === l;
            const escutada = escutadas.has(l);
            return (
              <button
                key={l}
                type="button"
                onClick={() => tocarLetra(l)}
                aria-pressed={activa}
                className={`flex aspect-square flex-col items-center justify-center rounded-k-md border-2 font-extrabold leading-none transition-[transform,box-shadow,background-color,color] duration-kfast active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper motion-reduce:transition-none motion-reduce:active:translate-y-0 ${
                  activa
                    ? "border-k-blue-500 bg-k-blue-50 text-k-blue-700 shadow-[0_3px_0_hsl(var(--k-blue-500))]"
                    : escutada
                      ? "border-k-green-500 bg-k-green-50 text-k-green-800 shadow-[0_3px_0_hsl(var(--k-green-700))]"
                      : "border-k-line bg-k-surface text-k-ink shadow-[0_3px_0_hsl(var(--k-line))]"
                }`}
              >
                <span className="text-lg">{letra}</span>
                <span className="mt-1 k-caption font-bold">{leitura}</span>
              </button>
            );
          })}
        </div>

        {letraAtiva && (() => {
          const ex = exemploDe(letraAtiva);
          return (
            <div className="mt-4 flex items-center gap-3 rounded-k-lg border-2 border-k-line bg-k-surface p-3 shadow-[0_4px_0_hsl(var(--k-line))]">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-k-md border-2 border-k-blue-700 bg-k-blue-500 text-xl font-extrabold text-k-blue-700 shadow-[0_3px_0_hsl(var(--k-blue-700))]">
                {letraAtiva}
              </div>
              <div className="min-w-0 flex-1">
                <p className="k-overline text-k-ink-subtle">EXEMPLO</p>
                {ex ? (
                  <>
                    <p className="k-body font-extrabold leading-tight text-k-ink">{ex.umbundu}</p>
                    <p className="k-caption leading-tight text-k-ink-muted">{ex.pt}</p>
                  </>
                ) : (
                  <p className="k-body-sm text-k-ink-muted">
                    Sem exemplo disponível ainda para esta letra.
                  </p>
                )}
              </div>
              {ex && (
                <button
                  type="button"
                  onClick={() => falar(ex.umbundu)}
                  aria-label="Ouvir exemplo"
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-k-md border-2 border-k-blue-700 bg-k-blue-500 text-k-blue-700 shadow-[0_3px_0_hsl(var(--k-blue-700))] transition-[transform,box-shadow] duration-kfast active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-surface motion-reduce:active:translate-y-0"
                >
                  <Volume2 className="h-5 w-5" strokeWidth={2.5} aria-hidden />
                </button>
              )}
            </div>
          );
        })()}

        <h2 className="k-h2 mb-3 mt-8 text-k-ink">Fonética & Fonologia</h2>
        <div className="space-y-3">
          {CARDS.map((c) => (
            <div
              key={c.titulo}
              className="rounded-k-lg border-2 border-k-line bg-k-surface p-4"
              style={{ boxShadow: `0 4px 0 hsl(${c.cor} / 0.4)` }}
            >
              <div className="mb-2 flex items-center gap-2.5">
                <span
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-k-md border-2 border-k-line bg-k-surface"
                  style={{ boxShadow: `0 3px 0 hsl(${c.cor} / 0.5)` }}
                  aria-hidden
                >
                  <c.Icon className="h-5 w-5" strokeWidth={2.5} style={{ color: corIcone(c.cor) }} />
                </span>
                <h3
                  className="k-body font-extrabold leading-tight"
                  style={{ color: corIcone(c.cor) }}
                >
                  {c.titulo}
                </h3>
              </div>
              <p className="k-body-sm leading-snug text-k-ink">{c.texto}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-k-lg border-2 border-k-line bg-k-brown-700 p-4 text-k-surface shadow-[0_4px_0_hsl(var(--k-scrim))]">
          <p className="k-body italic leading-snug">
            "Na ciência não há via magna, e só aquele que não temer o cansaço e
            escalar caminhos espinhosos poderá alcançar cumes resplandecentes."
          </p>
          <p className="k-overline mt-2 text-k-surface/90">
            — Karl Marx (citado por Dr. Mbala Vita)
          </p>
        </div>
      </div>
      <BottomNav />
    </motion.div>
  );
};
