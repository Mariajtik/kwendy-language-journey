/**
 * AvaliadorPronuncia — botão de gravação + cartão de resultado.
 * Usa `useAvaliacaoPronuncia` (que chama a edge function `kwendi-stt`).
 * Tokens Kwendi, alvos de 48 dp e movimento reduzido.
 */
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Mic, Square, Loader2, RotateCcw } from "lucide-react";
import { useAvaliacaoPronuncia } from "@/hooks/useAvaliacaoPronuncia";

interface Props {
  alvo: string;
  compact?: boolean;
}

const AvaliadorPronuncia = ({ alvo, compact = false }: Props) => {
  const { t } = useTranslation();
  const reduce = useReducedMotion() ?? false;
  const { estado, resultado, iniciar, parar, limpar } = useAvaliacaoPronuncia();

  const aOuvir = estado === "a-ouvir";
  const aAvaliar = estado === "a-avaliar";

  const corClasse = (score: number) =>
    score >= 80 ? "text-k-green-700" : score >= 50 ? "text-k-yellow-700" : "text-k-red-700";
  const feedback = (score: number) =>
    score >= 80
      ? t("pronuncia.boa", "Boa pronúncia!")
      : score >= 50
        ? t("pronuncia.quase", "Quase lá — tenta outra vez.")
        : t("pronuncia.tenta", "Tenta outra vez.");

  const clique = () => {
    if (aOuvir) void parar();
    else if (estado === "idle" || estado === "pronto" || estado === "erro") void iniciar(alvo);
  };

  return (
    <div className={compact ? "" : "space-y-3"}>
      <button
        type="button"
        onClick={clique}
        disabled={aAvaliar}
        aria-label={aOuvir ? t("pronuncia.parar", "Parar") : t("pronuncia.praticar", "Praticar pronúncia")}
        className={`${compact ? "h-12 w-12" : "h-14 w-14"} grid shrink-0 place-items-center rounded-k-md border-2 transition-[transform,box-shadow,background-color] duration-kfast active:translate-y-0.5 active:shadow-none disabled:opacity-50 disabled:active:translate-y-0 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-surface motion-reduce:transition-none motion-reduce:active:translate-y-0 ${
          aOuvir
            ? "border-k-red-700 bg-k-red-600 text-k-surface shadow-[0_3px_0_hsl(var(--k-red-700))]"
            : "border-k-blue-700 bg-k-blue-500 text-k-blue-700 shadow-[0_3px_0_hsl(var(--k-blue-700))]"
        }`}
      >
        {aAvaliar ? (
          <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden />
        ) : aOuvir ? (
          <Square className="h-5 w-5" fill="currentColor" aria-hidden />
        ) : (
          <Mic className="h-5 w-5" strokeWidth={2.5} aria-hidden />
        )}
      </button>

      <AnimatePresence>
        {resultado && estado === "pronto" && !compact && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 26 }}
            className="rounded-k-lg border-2 border-k-line bg-k-surface p-3 shadow-[0_3px_0_hsl(var(--k-line))]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`k-h3 k-num ${corClasse(resultado.score)}`}>
                {resultado.score}%
              </span>
              <button
                type="button"
                onClick={limpar}
                aria-label={t("pronuncia.reset", "Recomeçar")}
                className="grid h-12 w-12 place-items-center rounded-k-md text-k-ink-muted transition-colors hover:bg-k-sunken hover:text-k-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
              >
                <RotateCcw className="h-5 w-5" strokeWidth={2.5} aria-hidden />
              </button>
            </div>
            <p className={`k-body-sm font-extrabold ${corClasse(resultado.score)}`}>
              {feedback(resultado.score)}
            </p>
            {resultado.transcricao && (
              <p className="k-caption mt-2 italic text-k-ink-muted">
                {t("pronuncia.ouvi", "Ouvi")}: “{resultado.transcricao}”
              </p>
            )}
            {resultado.erros.length > 0 && (
              <p className="k-caption mt-1 text-k-ink-muted">
                {t("pronuncia.rever", "Rever")}:{" "}
                <span className="font-extrabold text-k-ink">{resultado.erros.join(", ")}</span>
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AvaliadorPronuncia;
