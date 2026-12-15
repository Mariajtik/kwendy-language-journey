/**
 * EstatisticasScreen — painel Premium com XP semanal, tempo estudado,
 * precisão, heatmap e exportação CSV. Se o utilizador não for premium,
 * mostra pré-visualização borrada com CTA para a loja.
 * Tokens Kwendi; respeita reduce-motion.
 */
import { motion, useReducedMotion } from "framer-motion";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Download, Lock } from "lucide-react";
import DefHeader from "@/screens/definicoes/_DefHeader";
import { useEstatisticas } from "@/hooks/useEstatisticas";
import { useOfensiva } from "@/hooks/useOfensiva";
import { useNivelamento } from "@/hooks/useNivelamento";
import { usePremium } from "@/contexts/PremiumContext";
import Heatmap from "@/components/stats/Heatmap";
import SemanaOfensiva from "@/components/stats/SemanaOfensiva";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/kwendi/Button";
import { Card } from "@/components/kwendi/Card";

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

const StatCard = ({ label, valor, sub }: { label: string; valor: string; sub?: string }) => (
  <Card tone="flat" className="p-4">
    <p className="k-overline text-k-ink-subtle">{label}</p>
    <p className="k-h2 k-num mt-1 text-k-ink">{valor}</p>
    {sub && <p className="k-caption mt-0.5 text-k-ink-muted">{sub}</p>}
  </Card>
);

const EstatisticasScreen = () => {
  const nav = useNavigate();
  const { t } = useTranslation();
  const { dados } = useEstatisticas();
  const { estado: of } = useOfensiva();
  const { estado: niv } = useNivelamento();
  const { ativo: premium } = usePremium();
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
        subtitulo={t("stats.subtitulo", "Progresso e ofensiva")}
      />
      <div className="relative mx-auto w-full max-w-3xl space-y-4 px-4 py-5 pb-32">
        <SemanaOfensiva titulo={t("stats.semana", "Esta semana")} />

        <div
          className={premium ? "space-y-4" : "pointer-events-none select-none space-y-4 blur-sm"}
          aria-hidden={!premium}
        >
          <div className="grid grid-cols-3 gap-3">
            <StatCard
              label={t("stats.ofensiva", "Ofensiva")}
              valor={String(of.ofensiva)}
              sub={t("stats.dias", "dias")}
            />
            <StatCard
              label={t("stats.chamas", "Chamas")}
              valor={String(of.chamasCongeladas)}
              sub={t("stats.congeladas", "congeladas")}
            />
            <StatCard
              label={t("stats.nivel", "Nível")}
              valor={niv.cefr ?? "—"}
              sub={t("stats.cefr", "CEFR")}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <StatCard
              label={t("stats.xpSemana", "XP semana")}
              valor={String(dados.xpSemanaAtual)}
              sub={delta === 0 ? "±0% vs. anterior" : `${delta > 0 ? "+" : ""}${delta}% vs. anterior`}
            />
            <StatCard
              label={t("stats.tempo", "Tempo 7d")}
              valor={tempoLegivel}
              sub={t("stats.tempoSub", "estudado")}
            />
            <StatCard
              label={t("stats.precisao", "Precisão")}
              valor={`${Math.round(dados.precisao7d * 100)}%`}
              sub={t("stats.7dias", "7 dias")}
            />
          </div>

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
          </Card>
        </div>

        {!premium && (
          <Card
            tone="flat"
            className="absolute inset-x-4 top-32 p-6 text-center shadow-k-overlay"
          >
            <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-k-pill bg-k-red-50 text-k-red-700">
              <Lock className="h-7 w-7" strokeWidth={2.5} aria-hidden />
            </div>
            <h2 className="k-h3 text-k-ink">
              {t("stats.gateTitulo", "Painel Premium")}
            </h2>
            <p className="k-body-sm mb-4 mt-1 text-k-ink-muted">
              {t(
                "stats.gateDesc",
                "Desbloqueia o painel completo: XP semanal, tempo estudado, precisão e mapa de calor.",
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
