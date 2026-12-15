/**
 * IdiomaScreen — permite trocar entre PT-AO, EN e FR em tempo real.
 * No emoji flags: a two-letter code tile carries the language.
 */
import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import DefHeader from "@/screens/definicoes/_DefHeader";
import { Card } from "@/components/kwendi/Card";
import { cn } from "@/lib/utils";
import { definirIdioma, IDIOMAS_SUPORTADOS, type IdiomaSuportado } from "@/i18n";

type Opt = { code: IdiomaSuportado; sigla: string; nativo: string };

const OPCOES: Opt[] = [
  { code: "pt-AO", sigla: "PT", nativo: "Português (Angola)" },
  { code: "en", sigla: "EN", nativo: "English" },
  { code: "fr", sigla: "FR", nativo: "Français" },
];

const IdiomaScreen = () => {
  const { t, i18n } = useTranslation();
  const reduce = useReducedMotion() ?? false;
  const actual = (IDIOMAS_SUPORTADOS as readonly string[]).includes(i18n.language)
    ? (i18n.language as IdiomaSuportado)
    : "pt-AO";

  return (
    <motion.div
      className="app-shell app-shell--reading k-paper-grain"
      style={{ minHeight: "100dvh" }}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      <DefHeader
        titulo={t("idioma.titulo", "Idioma do App")}
        subtitulo={t("idioma.subtitulo", "Escolhe o idioma da interface")}
      />
      <div className="px-4 py-5 pb-32">
        <p className="k-body-sm mb-4 text-k-ink-muted">
          {t(
            "idioma.descricao",
            "As lições permanecem em Umbundu. Apenas o Português da interface muda para a língua escolhida.",
          )}
        </p>
        <Card tone="flat" className="overflow-hidden divide-y divide-k-line">
          {OPCOES.map((op) => {
            const escolhido = op.code === actual;
            return (
              <button
                key={op.code}
                type="button"
                onClick={() => definirIdioma(op.code)}
                aria-pressed={escolhido}
                className={cn(
                  "flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-kfast focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-inset",
                  escolhido ? "bg-k-red-50" : "hover:bg-k-paper",
                )}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-k-sm bg-k-sunken k-overline text-k-ink-muted"
                  >
                    {op.sigla}
                  </span>
                  <span className="k-body font-extrabold text-k-ink">{op.nativo}</span>
                </span>
                {escolhido && (
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-k-pill bg-k-red-600 text-white">
                    <Check className="h-4 w-4" strokeWidth={4} aria-hidden />
                  </span>
                )}
              </button>
            );
          })}
        </Card>
      </div>
    </motion.div>
  );
};

export default IdiomaScreen;
