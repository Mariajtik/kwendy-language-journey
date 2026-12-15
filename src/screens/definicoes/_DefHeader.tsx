/**
 * Cabeçalho partilhado das telas de Definições.
 * Tokens Kwendi, 48 dp back button, one heading.
 */
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

const DefHeader = ({ titulo, subtitulo }: { titulo: string; subtitulo?: string }) => {
  const nav = useNavigate();
  const { t } = useTranslation();
  return (
    <header className="sticky top-0 z-20 border-b border-k-line bg-k-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => nav(-1)}
          aria-label={t("comum.voltar", "Voltar")}
          className="grid h-12 w-12 flex-shrink-0 place-items-center rounded-k-md border border-k-line bg-k-surface text-k-ink transition-colors duration-kfast hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={2.5} aria-hidden />
        </button>
        <div className="min-w-0">
          <h1 className="k-h1 text-k-ink">{titulo}</h1>
          {subtitulo && (
            <p className="k-body-sm mt-1 text-k-ink-muted">{subtitulo}</p>
          )}
        </div>
      </div>
    </header>
  );
};

export default DefHeader;
