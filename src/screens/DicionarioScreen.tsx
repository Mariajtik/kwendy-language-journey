/**
 * DicionarioScreen — tradutor PT ⇄ Umbundu.
 * Pesquisa local fuzzy + opção "Pedir à IA" (placeholder local, futuramente
 * edge function `dicionario-ia`). Ditado por voz via Web Speech API.
 * Salva favoritos em localStorage.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  Search,
  Mic,
  Volume2,
  Bookmark,
  BookmarkCheck,
  X,
} from "lucide-react";
import BottomNav from "@/components/BottomNav";
import KwendiIcon from "@/components/icons/KwendiIcon";
import AvaliadorPronuncia from "@/components/AvaliadorPronuncia";
import { Button } from "@/components/kwendi/Button";
import { DICIONARIO, pesquisar, type EntradaDic } from "@/data/dicionario";
import { bumpStat, STATS } from "@/lib/stats";
import { toast } from "sonner";
import { falarKwendi } from "@/lib/kwendiVoice";

const FAV_KEY = "kwendi.caderno.guardadas";
const LEGACY_FAV_KEY = "kwendi.dicionario.favoritos";

const BTN_ICONE =
  "grid h-12 w-12 shrink-0 place-items-center rounded-k-md transition-[transform,box-shadow,background-color,color] duration-kfast active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-surface motion-reduce:transition-none motion-reduce:active:translate-y-0";

/** Type lightweight para Web Speech API */
type SR = {
  start: () => void;
  stop: () => void;
  onresult: (e: { results: { 0: { transcript: string } }[] }) => void;
  onerror: (e: unknown) => void;
  onend: () => void;
  lang: string;
  continuous: boolean;
  interimResults: boolean;
};

const DicionarioScreen = () => {
  const nav = useNavigate();
  const { t } = useTranslation();
  const reduce = useReducedMotion() ?? false;
  const [query, setQuery] = useState("");
  const [favoritos, setFavoritos] = useState<string[]>(() => {
    try {
      const atual = localStorage.getItem(FAV_KEY);
      if (atual) return JSON.parse(atual);
      // Migra chave antiga (uma vez)
      const legacy = localStorage.getItem(LEGACY_FAV_KEY);
      if (legacy) {
        localStorage.setItem(FAV_KEY, legacy);
        localStorage.removeItem(LEGACY_FAV_KEY);
        return JSON.parse(legacy);
      }
      return [];
    } catch {
      return [];
    }
  });
  const [escutando, setEscutando] = useState(false);
  const [iaResposta, setIaResposta] = useState<string | null>(null);
  const [jaContou, setJaContou] = useState(false);
  const recRef = useRef<SR | null>(null);

  useEffect(() => {
    localStorage.setItem(FAV_KEY, JSON.stringify(favoritos));
  }, [favoritos]);

  const resultados = useMemo(() => pesquisar(query), [query]);

  // Antes de pesquisar, sugere uma amostra para explorar.
  // Os guardados vivem agora em Caderno.
  const amostra = useMemo(() => DICIONARIO.slice(0, 12), []);
  const lista: EntradaDic[] = query.trim() ? resultados : amostra;

  // Conta a primeira pesquisa significativa (usado pela conquista "Curioso").
  useEffect(() => {
    if (!jaContou && query.trim().length >= 2) {
      bumpStat(STATS.dicionarioBuscas);
      setJaContou(true);
    }
  }, [query, jaContou]);

  const toggleFav = (id: string) =>
    setFavoritos((prev) => {
      if (prev.includes(id)) {
        toast(t("dicionario.removida"));
        return prev.filter((x) => x !== id);
      }
      toast(t("dicionario.guardada"), {
        description: t("dicionario.guardadaDesc"),
        action: { label: t("dicionario.abrir"), onClick: () => nav("/secao/caderno") },
      });
      return [...prev, id];
    });

  const falar = (texto: string) => {
    void falarKwendi(texto, { contexto: "vocab" });
  };

  const iniciarVoz = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SR;
      webkitSpeechRecognition?: new () => SR;
    };
    const SRClass = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SRClass) {
      alert("O teu navegador não suporta ditado por voz.");
      return;
    }
    const rec = new SRClass();
    rec.lang = "pt-PT";
    rec.continuous = false;
    rec.interimResults = false;
    rec.onresult = (e) => {
      const t = e.results[0][0].transcript;
      setQuery(t);
    };
    rec.onend = () => setEscutando(false);
    rec.onerror = () => setEscutando(false);
    recRef.current = rec;
    setEscutando(true);
    rec.start();
  };

  const pararVoz = () => {
    recRef.current?.stop();
    setEscutando(false);
  };

  const pedirIA = () => {
    const opcoes = [
      `Tradução aproximada: "${query}" pode ser semelhante a uma palavra do registo do Wambu. Verifica com um falante.`,
      `Não percebi bem o que disseste — quiseste dizer "${DICIONARIO[Math.floor(Math.random() * DICIONARIO.length)].umbundu}"?`,
      `Esta palavra ainda não está na nossa base de dados. Em breve adicionamos.`,
    ];
    setIaResposta(opcoes[Math.floor(Math.random() * opcoes.length)]);
  };

  return (
    <motion.div
      className="app-shell app-shell--wide k-paper-grain relative"
      style={{ minHeight: "100dvh" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      <div className="sticky top-0 z-20 mx-auto w-full max-w-3xl border-b-2 border-k-line bg-k-paper/90 px-4 pb-3 pt-4 backdrop-blur sm:px-5">
        <div className="mb-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => nav(-1)}
            aria-label={t("comum.voltar")}
            className={`${BTN_ICONE} border-2 border-k-line bg-k-surface text-k-ink shadow-[0_3px_0_hsl(var(--k-line))] hover:bg-k-paper`}
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2.5} aria-hidden />
          </button>
          <div className="min-w-0">
            <h1 className="k-h2 truncate text-k-ink">{t("dicionario.titulo")}</h1>
            <p className="k-caption text-k-ink-muted">{t("dicionario.subtitulo")}</p>
          </div>
        </div>

        {/* Search bar grande */}
        <div className="flex items-center gap-2 rounded-k-lg border-2 border-k-line bg-k-surface px-3 py-2 shadow-[0_4px_0_hsl(var(--k-line))]">
          <Search className="h-5 w-5 flex-shrink-0 text-k-ink-subtle" aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("dicionario.placeholder")}
            className="min-w-0 flex-1 bg-transparent text-base font-bold text-k-ink outline-none placeholder:text-k-ink-subtle"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={t("comum.fechar")}
              className="grid h-12 w-12 shrink-0 place-items-center rounded-k-pill text-k-ink-subtle transition-colors hover:bg-k-sunken hover:text-k-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
            >
              <X className="h-5 w-5" strokeWidth={2.5} aria-hidden />
            </button>
          )}
          <button
            type="button"
            onClick={escutando ? pararVoz : iniciarVoz}
            aria-label={escutando ? "Parar ditado por voz" : t("dicionario.praticar")}
            aria-pressed={escutando}
            className={`grid h-12 w-12 flex-shrink-0 place-items-center rounded-k-md border-2 transition-[transform,box-shadow,background-color] duration-kfast active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-surface motion-reduce:active:translate-y-0 ${
              escutando
                ? "border-k-red-700 bg-k-red-600 text-k-surface shadow-[0_3px_0_hsl(var(--k-red-700))]"
                : "border-k-green-700 bg-k-green-500 text-k-green-800 shadow-[0_3px_0_hsl(var(--k-green-700))]"
            }`}
          >
            <Mic
              className={`h-5 w-5 ${escutando ? "animate-pulse motion-reduce:animate-none" : ""}`}
              aria-hidden
            />
          </button>
        </div>

        {escutando && (
          <div
            role="status"
            aria-live="polite"
            className="mt-2 flex items-center gap-3 rounded-k-md border-2 border-k-red-500 bg-k-red-50 px-3 py-2"
          >
            <span className="flex h-6 items-center gap-1" aria-hidden>
              {[0, 1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className="w-1 rounded-k-pill bg-k-red-600 animate-pulse motion-reduce:animate-none"
                  style={{
                    height: `${[10, 20, 14, 22, 12][i]}px`,
                    animationDelay: `${i * 0.12}s`,
                    animationDuration: "0.9s",
                  }}
                />
              ))}
            </span>
            <p className="k-caption font-bold text-k-red-700">
              A ouvir… fala agora. Toca no microfone para parar.
            </p>
          </div>
        )}
      </div>

      {/* Resultados */}
      <div className="mx-auto w-full max-w-3xl space-y-3 px-4 pb-28 pt-4 sm:px-5">
        {query.trim() && resultados.length === 0 && (
          <div className="rounded-k-lg border-2 border-dashed border-k-line bg-k-surface p-5 text-center">
            <p className="k-body font-extrabold text-k-ink">
              {t("dicionario.semResultados")} “{query}”
            </p>
            <p className="k-body-sm mb-4 mt-1 text-k-ink-muted">
              {t("dicionario.iaSugerir")}
            </p>
            <Button variant="secondary" onClick={pedirIA}>
              <KwendiIcon name="pensador" className="h-5 w-5" /> {t("dicionario.pedirIa")}
            </Button>
            {iaResposta && (
              <p className="k-body-sm mt-4 italic text-k-ink-muted">{iaResposta}</p>
            )}
          </div>
        )}

        {!query.trim() && (
          <div className="flex items-center justify-between gap-2">
            <p className="k-overline text-k-ink-subtle">{t("dicionario.explorar")}</p>
            <button
              type="button"
              onClick={() => nav("/secao/caderno")}
              className="inline-flex min-h-12 items-center rounded-k-sm px-2 k-body-sm font-extrabold text-k-blue-700 underline underline-offset-2 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
            >
              {t("dicionario.verCaderno")}
            </button>
          </div>
        )}

        <AnimatePresence initial={false}>
          {lista.map((e) => {
            const fav = favoritos.includes(e.id);
            return (
              <motion.div
                key={e.id}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0 }}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 26 }}
                className="flex items-center gap-2 rounded-k-lg border-2 border-k-line bg-k-surface p-3 shadow-[0_3px_0_hsl(var(--k-line))]"
              >
                <div className="min-w-0 flex-1">
                  <p className="k-body font-extrabold leading-tight text-k-ink">{e.umbundu}</p>
                  <p className="k-body-sm leading-tight text-k-ink-muted">{e.pt}</p>
                </div>
                <button
                  type="button"
                  onClick={() => falar(e.umbundu)}
                  aria-label={t("dicionario.ouvir")}
                  className={`${BTN_ICONE} bg-k-blue-50 text-k-blue-700 hover:bg-k-surface`}
                >
                  <Volume2 className="h-5 w-5" strokeWidth={2.5} aria-hidden />
                </button>
                <AvaliadorPronuncia alvo={e.umbundu} compact />
                <button
                  type="button"
                  onClick={() => toggleFav(e.id)}
                  aria-label={fav ? t("dicionario.removida") : t("dicionario.guardada")}
                  aria-pressed={fav}
                  className={`${BTN_ICONE} ${
                    fav
                      ? "border-2 border-k-yellow-500 bg-k-yellow-50 text-k-yellow-700"
                      : "bg-k-sunken text-k-ink-subtle hover:bg-k-line hover:text-k-ink"
                  }`}
                >
                  {fav ? (
                    <BookmarkCheck className="h-5 w-5" strokeWidth={2.5} aria-hidden />
                  ) : (
                    <Bookmark className="h-5 w-5" strokeWidth={2.5} aria-hidden />
                  )}
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <BottomNav />
    </motion.div>
  );
};

export default DicionarioScreen;
