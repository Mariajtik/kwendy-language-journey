/**
 * EstatisticasScreen — painel gamificado de estatísticas.
 * Tokens Kwendi; respeita reduce-motion.
 */
import { motion, useReducedMotion } from "framer-motion";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Download, Lock, TrendingUp, TrendingDown } from "lucide-react";
import DefHeader from "@/screens/definicoes/_DefHeader";
import { useEstatisticas } from "@/hooks/useEstatisticas";
import { useOfensiva } from "@/hooks/useOfensiva";
import { useNivelamento } from "@/hooks/useNivelamento";
import { usePremium } from "@/contexts/PremiumContext";
import { useSaldo } from "@/hooks/useSaldo";
import Heatmap from "@/components/stats/Heatmap";
import SemanaOfensiva from "@/components/stats/SemanaOfensiva";
import GraficoSemanal from "@/components/stats/GraficoSemanal";
import DialPrecisao from "@/components/stats/DialPrecisao";
import RecordesPessoais from "@/components/stats/RecordesPessoais";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/kwendi/Button";
import { Card } from "@/components/kwendi/Card";
import { cn } from "@/lib/utils";

function exportarCsv(dias: { data: string; xp: number; minutos: number; acertos: number; erros: number }[]) {
  const linhas = [
    "data,xp,minutos,precisao",
    ...dias.map((d) => {
      const total = d.acertos + d.erros;
      const prec = total === 0 ? "" : ((d.acertos / total) * 100).toFixed(1);
      return `${d.data},${d.xp},${d.minutos.toFixed(1)},${prec}`;
    }),
  ];
  const blob = new Blob([linhas.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  const d = new Date();
  const iso = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(
    d.getDate(),
  ).padStart(2, "0")}`;
  a.download = `stats-kwendi-${iso}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const EstatisticasScreen = () => {
  const nav = useNavigate();
  const { t } = useTranslation();
  const { dados } = useEstatisticas();
  const { estado: of } = useOfensiva();
  const { estado: niv } = useNivelamento();
  const { ativo: premium } = usePremium();
  const { saldo } = useSaldo();
  const reduce = useReducedMotion() ?? false;

  const delta = useMemo(() => {
    if (dados.xpSemanaAnterior === 0) return dados.xpSemanaAtual === 0 ? 0 : 100;
    return Math.round(
      ((dados.xpSemanaAtual - dados.xpSemanaAnterior) / dados.xpSemanaAnterior) * 100,
    );
  }, [dados]);

  const tempoLegivel = useMemo(() => {
    const min = Math.round(dados.tempoTotal7d / 60);
    if (min < 60) return `${min} min`;
    const h = Math.floor(min / 60);
    const rem = min % 60;
    return rem === 0 ? `${h}h` : `${h}h ${rem}m`;
  }, [dados.tempoTotal7d]);

  const hojeIso = useMemo(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }, []);

  const deltaPositivo = delta >= 0;

  return (
    <motion.div
      className="app-shell app-shell--wide k-paper-grain"
      style={{ minHeight: "100dvh" }}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      <DefHeader
        titulo={t("stats.titulo", "Estatísticas")}
        subtitulo={t("stats.subtitulo", "O teu ritmo de aprendiz")}
      />
      <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-5 pb-32">
        {/* Hero: ritmo de aprendiz */}
        <Card
          tone="raised"
          className="border-b-4 border-k-red-700 p-5"
        >
          <p className="k-overline text-k-ink-subtle">
            {t("stats.hero", "O Teu Ritmo de Aprendiz")}
          </p>
          <div className="mt-3 grid grid-cols-3 gap-3">
            <div className="flex flex-col">
              <span className="k-caption text-k-ink-muted">XP total</span>
              <span className="k-h2 k-num text-k-ink">{saldo.xp}</span>
            </div>
            <div className="flex flex-col">
              <span className="k-caption text-k-ink-muted">Tempo 7d</span>
              <span className="k-h2 k-num text-k-ink">{tempoLegivel}</span>
            </div>
            <div className="flex flex-col">
              <span className="k-caption text-k-ink-muted">Nível</span>
              <span className="inline-flex w-fit items-center rounded-k-pill bg-k-red-50 px-3 py-1 k-h3 k-num text-k-red-700">
                {niv.cefr ?? "—"}
              </span>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-k-pill px-3 py-1 k-caption font-extrabold",
                deltaPositivo
                  ? "bg-k-green-50 text-k-green-700"
                  : "bg-k-red-50 text-k-red-700",
              )}
            >
              {deltaPositivo ? (
                <TrendingUp className="h-3.5 w-3.5" aria-hidden />
              ) : (
                <TrendingDown className="h-3.5 w-3.5" aria-hidden />
              )}
              {delta === 0
                ? "±0% vs semana anterior"
                : `${delta > 0 ? "+" : ""}${delta}% vs semana anterior`}
            </span>
          </div>
        </Card>

        <SemanaOfensiva titulo={t("stats.semana", "Esta semana")} />

        {/* Gráfico semanal — livre */}
        <Card tone="flat" className="p-4">
          <p className="k-overline mb-3 text-k-ink-subtle">
            {t("stats.grafico", "XP por dia (esta semana)")}
          </p>
          <GraficoSemanal dias={dados.diasSemanaAtual} hojeIso={hojeIso} />
        </Card>

        {/* Precisão — livre */}
        <Card tone="flat" className="p-4">
          <p className="k-overline mb-3 text-k-ink-subtle">
            {t("stats.precisao", "Taxa de Acerto")}
          </p>
          <div className="flex justify-center">
            <DialPrecisao precisao={dados.precisao7d} />
          </div>
        </Card>

        {/* Recordes pessoais — livre */}
        <section>
          <h2 className="k-h3 mb-3 text-k-ink">
            {t("stats.recordes", "Recordes Pessoais")}
          </h2>
          <RecordesPessoais
            recordes={{
              maiorOfensiva: dados.melhorOfensiva,
              diaMaisProdutivoXp: dados.diaMaisProdutivoXp,
              diaMaisProdutivoData: dados.diaMaisProdutivoData,
              totalLicoes: dados.totalLicoes,
            }}
          />
        </section>

        {/* Premium: heatmap + export + breakdown */}
        {premium ? (
          <Card tone="flat" className="p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="k-overline text-k-ink-subtle">
                {t("stats.heatmap", "Actividade (20 semanas)")}
              </p>
              <button
                type="button"
                onClick={() => exportarCsv(dados.heatmap)}
                className="inline-flex min-h-12 items-center gap-1.5 rounded-k-pill border border-k-line bg-k-surface px-3 k-caption text-k-ink transition-colors duration-kfast hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper"
              >
                <Download className="h-4 w-4" strokeWidth={2.5} aria-hidden />
                {t("stats.exportar", "Exportar CSV")}
              </button>
            </div>
            <Heatmap dias={dados.heatmap} />
            <div className="mt-4 rounded-k-md bg-k-sunken p-3">
              <p className="k-caption font-extrabold text-k-ink">
                {t("stats.breakdown", "Erros por tipo (Premium)")}
              </p>
              <p className="k-caption text-k-ink-muted">
                {t("stats.breakdownDesc", "Em breve: análise granular dos teus erros.")}
              </p>
            </div>
          </Card>
        ) : (
          <Card tone="warm" className="border-2 border-k-yellow-500/40 p-6 text-center">
            <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-k-pill bg-k-yellow-50 text-k-yellow-700">
              <Lock className="h-7 w-7" strokeWidth={2.5} aria-hidden />
            </div>
            <h2 className="k-h3 text-k-ink">
              {t("stats.vipTitulo", "Desbloqueia o painel Premium")}
            </h2>
            <p className="k-body-sm mb-4 mt-1 text-k-ink-muted">
              {t(
                "stats.vipDesc",
                "Mapa de calor de 20 semanas, exportação CSV e análise granular dos erros.",
              )}
            </p>
            <Button block onClick={() => nav("/loja")}>
              {t("stats.gateCta", "Obter Premium")}
            </Button>
          </Card>
        )}
      </div>
    </motion.div>
  );
};

export default EstatisticasScreen;
