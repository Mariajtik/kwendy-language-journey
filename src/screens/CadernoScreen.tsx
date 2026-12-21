/**
 * CadernoScreen — o acervo pessoal de palavras do utilizador.
 * 3 tabs:
 *   - Guardadas: palavras favoritadas no Dicionário
 *   - Aprendidas: derivadas de secções concluídas (useProgresso + currículo)
 *   - Rever: palavras marcadas para revisão (placeholder por agora)
 */
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowLeft, Volume2, BookmarkCheck, GraduationCap, RotateCcw } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import KwendiIcon from "@/components/icons/KwendiIcon";
import FalaPersonagem from "@/components/personagens/FalaPersonagem";
import { Button } from "@/components/kwendi/Button";
import { DICIONARIO, type EntradaDic } from "@/data/dicionario";
import { useProgresso } from "@/hooks/useProgresso";
import { CURRICULO } from "@/data/curriculo";
import { falarKwendi } from "@/lib/kwendiVoice";

const FAV_KEY = "kwendi.caderno.guardadas";
const REVER_KEY = "kwendi.caderno.rever";

type Tab = "guardadas" | "aprendidas" | "rever";

const TABS: { id: Tab; label: string; Icon: LucideIcon }[] = [
  { id: "guardadas", label: "Guardadas", Icon: BookmarkCheck },
  { id: "aprendidas", label: "Aprendidas", Icon: GraduationCap },
  { id: "rever", label: "Rever", Icon: RotateCcw },
];

const BTN_ICONE =
  "grid h-12 w-12 shrink-0 place-items-center rounded-k-md transition-[transform,box-shadow,background-color,color] duration-kfast active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-surface motion-reduce:transition-none motion-reduce:active:translate-y-0";

const falar = (texto: string) => {
  void falarKwendi(texto, { contexto: "vocab" });
};

const CadernoScreen = () => {
  const nav = useNavigate();
  const reduce = useReducedMotion() ?? false;
  const [tab, setTab] = useState<Tab>("guardadas");
  const { estado } = useProgresso();

  const [favoritos, setFavoritos] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(FAV_KEY) ?? "[]");
    } catch {
      return [];
    }
  });
  useEffect(() => {
    localStorage.setItem(FAV_KEY, JSON.stringify(favoritos));
  }, [favoritos]);

  const guardadas: EntradaDic[] = useMemo(
    () => DICIONARIO.filter((d) => favoritos.includes(d.id)),
    [favoritos],
  );

  /** Secções concluídas → títulos como "palavras aprendidas" */
  const aprendidas = useMemo(() => {
    const out: { id: string; titulo: string; modulo: string }[] = [];
    for (const m of CURRICULO) {
      for (const u of m.unidades) {
        for (const s of u.seccoes) {
          if (estado.seccoesCompletas.includes(s.id) && s.tipo === "licao") {
            out.push({ id: s.id, titulo: s.titulo, modulo: `M${m.numero} · ${u.titulo}` });
          }
        }
      }
    }
    return out;
  }, [estado.seccoesCompletas]);

  const rever: string[] = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(REVER_KEY) ?? "[]");
    } catch {
      return [];
    }
  }, []);

  const anim = reduce
    ? { initial: false as const, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0 } }
    : {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0 },
        transition: { duration: 0.2 },
      };

  return (
    <motion.div
      className="app-shell k-paper-grain relative"
      style={{ minHeight: "100dvh" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      <div className="sticky top-0 z-20 border-b-2 border-k-line bg-k-paper/90 px-4 pb-3 pt-4 backdrop-blur">
        <div className="mb-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => nav(-1)}
            aria-label="Voltar"
            className={`${BTN_ICONE} border-2 border-k-line bg-k-surface text-k-ink shadow-[0_3px_0_hsl(var(--k-line))] hover:bg-k-paper`}
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2.5} aria-hidden />
          </button>
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-k-md border-2 border-k-line bg-k-green-50 text-k-green-700 shadow-[0_3px_0_hsl(var(--k-line))]">
            <KwendiIcon name="caderno" className="h-7 w-7" />
          </div>
          <div className="min-w-0">
            <h1 className="k-h2 truncate text-k-ink">Caderno</h1>
            <p className="k-caption text-k-ink-muted">O teu vocabulário, sempre à mão.</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {TABS.map((t) => {
            const ativo = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                aria-pressed={ativo}
                className={`inline-flex min-h-12 items-center justify-center gap-1.5 rounded-k-pill border-2 px-2 k-caption font-extrabold transition-[transform,box-shadow,background-color,color] duration-kfast active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper motion-reduce:transition-none motion-reduce:active:translate-y-0 ${
                  ativo
                    ? "border-k-green-700 bg-k-green-500 text-k-green-800 shadow-[0_3px_0_hsl(var(--k-green-700))]"
                    : "border-k-line bg-k-surface text-k-ink-muted hover:bg-k-paper hover:text-k-ink"
                }`}
              >
                <t.Icon
                  className="hidden h-4 w-4 shrink-0 min-[360px]:block"
                  strokeWidth={2.5}
                  aria-hidden
                />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-4 pb-28 pt-4">
        <AnimatePresence mode="wait">
          {tab === "guardadas" && (
            <motion.div key="g" {...anim} className="space-y-3">
              {guardadas.length === 0 ? (
                <EmptyState
                  titulo="Ainda não guardaste palavras."
                  desc="Marca palavras como favoritas no Dicionário para as veres aqui."
                  cta="Abrir Dicionário"
                  onCta={() => nav("/dicionario")}
                />
              ) : (
                guardadas.map((e) => (
                  <div
                    key={e.id}
                    className="flex items-center gap-2 rounded-k-lg border-2 border-k-line bg-k-surface p-3 shadow-[0_3px_0_hsl(var(--k-line))]"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="k-body font-extrabold leading-tight text-k-ink">{e.umbundu}</p>
                      <p className="k-body-sm leading-tight text-k-ink-muted">{e.pt}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => falar(e.umbundu)}
                      aria-label="Ouvir"
                      className={`${BTN_ICONE} bg-k-blue-50 text-k-blue-700 hover:bg-k-surface`}
                    >
                      <Volume2 className="h-5 w-5" strokeWidth={2.5} aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => setFavoritos((p) => p.filter((x) => x !== e.id))}
                      aria-label="Remover"
                      className={`${BTN_ICONE} border-2 border-k-yellow-500 bg-k-yellow-50 text-k-yellow-700`}
                    >
                      <BookmarkCheck className="h-5 w-5" strokeWidth={2.5} aria-hidden />
                    </button>
                  </div>
                ))
              )}
            </motion.div>
          )}

          {tab === "aprendidas" && (
            <motion.div key="a" {...anim} className="space-y-3">
              {aprendidas.length === 0 ? (
                <EmptyState
                  titulo="Ainda nenhuma lição concluída."
                  desc="Termina secções no Início para acumulares conhecimento aqui."
                  cta="Ir para Início"
                  onCta={() => nav("/home")}
                />
              ) : (
                aprendidas.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-k-lg border-2 border-k-line bg-k-surface p-3 shadow-[0_3px_0_hsl(var(--k-line))]"
                  >
                    <p className="k-overline text-k-ink-subtle">{a.modulo}</p>
                    <p className="k-body mt-0.5 font-extrabold text-k-ink">{a.titulo}</p>
                  </div>
                ))
              )}
            </motion.div>
          )}

          {tab === "rever" && (
            <motion.div key="r" {...anim}>
              {rever.length === 0 ? (
                <EmptyState
                  titulo="Sem palavras para rever."
                  desc="Quando errares numa lição, a palavra aparece aqui para treinares."
                  cta="Treinar uma lição"
                  onCta={() => nav("/home")}
                />
              ) : (
                <div className="rounded-k-lg border-2 border-k-line bg-k-surface p-3 shadow-[0_3px_0_hsl(var(--k-line))]">
                  <p className="k-body-sm text-k-ink">{rever.length} palavras para rever.</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <BottomNav />
    </motion.div>
  );
};

/** Estado vazio do Caderno: a Hossy orienta e o botão leva ao próximo passo. */
const EmptyState = ({
  titulo,
  desc,
  cta,
  onCta,
}: {
  titulo: string;
  desc: string;
  cta: string;
  onCta: () => void;
}) => (
  <div className="rounded-k-lg border-2 border-dashed border-k-line bg-k-surface p-5">
    <FalaPersonagem
      personagem="hossy"
      slotArte="hossy-lupa"
      corRotulo="text-k-green-800"
      tamanho="md"
      fala={
        <>
          <span className="block font-extrabold text-k-ink">{titulo}</span>
          <span className="mt-0.5 block k-caption leading-snug text-k-ink-muted">{desc}</span>
        </>
      }
      className="mb-4 text-left"
    />
    <div className="flex justify-center">
      <Button variant="green" onClick={onCta}>
        {cta}
      </Button>
    </div>
  </div>
);

export default CadernoScreen;
