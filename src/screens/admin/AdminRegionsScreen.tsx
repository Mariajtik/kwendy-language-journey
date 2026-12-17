import { useEffect, useMemo, useState } from "react";
import { getAdminDataSource, type OverviewStats } from "@/admin/dataSource";
import { StatCard } from "@/components/admin/StatCard";
import { MapPin, Globe2, Flag } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const AXIS = { stroke: "hsl(var(--k-ink-subtle))", fontSize: 12 };
const GRID = "hsl(var(--k-line))";
const CRIMSON = "hsl(var(--k-red-500))";
const TOOLTIP = {
  background: "hsl(var(--k-surface))",
  border: "1px solid hsl(var(--k-line))",
  borderRadius: 12,
  color: "hsl(var(--k-ink))",
};
const CARD = "rounded-k-lg border-2 border-k-line bg-k-surface p-5 shadow-[0_3px_0_hsl(var(--k-line))]";
const CARD_TITLE = "k-body-sm font-extrabold text-k-ink-muted mb-4";

const AdminRegionsScreen = () => {
  const ds = getAdminDataSource();
  const [ov, setOv] = useState<OverviewStats | null>(null);

  useEffect(() => {
    ds.getOverview().then(setOv);
  }, [ds]);

  const provincias = ov?.porRegiao ?? [];
  const paises = ov?.porPais ?? [];

  const stats = useMemo(() => {
    const totalPaises = paises.length;
    const angola = paises.find((p) => p.pais === "Angola")?.total ?? 0;
    const outrosPaises = paises.filter((p) => p.pais !== "Angola");
    const totalOutros = outrosPaises.reduce((a, b) => a + b.total, 0);
    const totalGeo = angola + totalOutros;
    const pctAngola = totalGeo ? Math.round((angola / totalGeo) * 100) : 0;
    return { totalPaises, pctAngola, outrosPaises, totalGeo };
  }, [paises]);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-extrabold text-k-ink">Regiões</h1>
        <p className="k-body-sm text-k-ink-muted">Distribuição geográfica dos utilizadores.</p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Províncias distintas" value={provincias.length} icon={<MapPin className="h-4 w-4" aria-hidden />} />
        <StatCard label="Países distintos" value={stats.totalPaises} icon={<Globe2 className="h-4 w-4" aria-hidden />} />
        <StatCard label="% Angola" value={`${stats.pctAngola}%`} hint="vs diáspora" icon={<Flag className="h-4 w-4" aria-hidden />} />
      </div>

      <section className={CARD}>
        <h2 className={CARD_TITLE}>Utilizadores por região</h2>
        <div className="h-96">
          <ResponsiveContainer>
            <BarChart data={provincias} layout="vertical" margin={{ left: 30 }}>
              <CartesianGrid stroke={GRID} horizontal={false} />
              <XAxis type="number" tick={AXIS} allowDecimals={false} />
              <YAxis type="category" dataKey="regiao" tick={AXIS} width={130} />
              <Tooltip contentStyle={TOOLTIP} labelStyle={{ color: "hsl(var(--k-ink))" }} />
              <Bar dataKey="total" fill={CRIMSON} radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {stats.outrosPaises.length > 0 && (
        <section className={CARD}>
          <h2 className={CARD_TITLE}>Diáspora — utilizadores por país (excluindo Angola)</h2>
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={stats.outrosPaises}>
                <CartesianGrid stroke={GRID} vertical={false} />
                <XAxis dataKey="pais" tick={AXIS} interval={0} angle={-25} textAnchor="end" height={70} />
                <YAxis tick={AXIS} allowDecimals={false} />
                <Tooltip contentStyle={TOOLTIP} labelStyle={{ color: "hsl(var(--k-ink))" }} />
                <Bar dataKey="total" fill="hsl(var(--k-blue-500))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      <div className="overflow-x-auto rounded-k-lg border-2 border-k-line bg-k-surface shadow-[0_3px_0_hsl(var(--k-line))]">
        <table className="min-w-full text-sm">
          <thead className="bg-k-sunken k-overline text-k-ink-muted">
            <tr>
              <th className="text-left px-4 py-3">Região</th>
              <th className="text-right px-4 py-3">Utilizadores</th>
              <th className="text-right px-4 py-3">% do total</th>
            </tr>
          </thead>
          <tbody>
            {provincias.map((r) => {
              const total = provincias.reduce((a, b) => a + b.total, 0);
              const pct = total ? Math.round((r.total / total) * 100) : 0;
              return (
                <tr key={r.regiao} className="border-t border-k-line hover:bg-k-paper">
                  <td className="px-4 py-3 text-k-ink">{r.regiao}</td>
                  <td className="px-4 py-3 text-right font-mono text-k-ink">{r.total}</td>
                  <td className="px-4 py-3 text-right font-mono text-k-ink-muted">{pct}%</td>
                </tr>
              );
            })}
            {provincias.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-k-ink-muted">
                  Ainda sem dados de região.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminRegionsScreen;
