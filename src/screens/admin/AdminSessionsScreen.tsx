import { useEffect, useState } from "react";
import { getAdminDataSource, type SessionStats } from "@/admin/dataSource";
import { StatCard } from "@/components/admin/StatCard";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts";

const fmt = (ms: number) => {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  if (h) return `${h}h ${m % 60}m`;
  if (m) return `${m}m ${s % 60}s`;
  return `${s}s`;
};

const AXIS = { fill: "hsl(var(--k-ink-subtle))", fontSize: 12 };
const GRID = "hsl(var(--k-line))";
const RED = "hsl(var(--k-red-500))";
const BLUE = "hsl(var(--k-blue-500))";
const TOOLTIP = {
  background: "hsl(var(--k-surface))",
  border: "1px solid hsl(var(--k-line))",
  borderRadius: 12,
  color: "hsl(var(--k-ink))",
};

const AdminSessionsScreen = () => {
  const ds = getAdminDataSource();
  const [sess, setSess] = useState<SessionStats | null>(null);

  useEffect(() => {
    ds.getSessions().then(setSess);
  }, [ds]);

  const dataMin = (sess?.porDia ?? []).map((d) => ({ dia: d.dia.slice(5), minutos: Math.round(d.tempoMs / 60000) }));

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-extrabold text-k-ink">Sessões</h1>
        <p className="k-body-sm text-k-ink-muted">Tempo no app e frequência de uso.</p>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total de sessões" value={sess?.totalSessoes ?? 0} />
        <StatCard label="Tempo total" value={fmt(sess?.tempoTotalMs ?? 0)} />
        <StatCard label="Tempo médio" value={fmt(sess?.tempoMedioMs ?? 0)} />
        <StatCard label="Ativos hoje" value={sess?.ativosHoje ?? 0} />
      </div>

      <section className="rounded-k-lg border-2 border-k-line bg-k-surface p-5 shadow-[0_3px_0_hsl(var(--k-line))]">
        <h2 className="k-body-sm font-extrabold text-k-ink-muted mb-4">Sessões por dia (30d)</h2>
        <div className="h-64">
          <ResponsiveContainer>
            <LineChart data={sess?.porDia ?? []}>
              <CartesianGrid stroke={GRID} vertical={false} />
              <XAxis dataKey="dia" tick={AXIS} tickFormatter={(d) => d.slice(5)} />
              <YAxis tick={AXIS} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP} labelStyle={{ color: "hsl(var(--k-ink))" }} />
              <Line type="monotone" dataKey="sessoes" stroke={RED} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-k-lg border-2 border-k-line bg-k-surface p-5 shadow-[0_3px_0_hsl(var(--k-line))]">
        <h2 className="k-body-sm font-extrabold text-k-ink-muted mb-4">Minutos no app por dia</h2>
        <div className="h-64">
          <ResponsiveContainer>
            <AreaChart data={dataMin}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={BLUE} stopOpacity={0.6} />
                  <stop offset="100%" stopColor={BLUE} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={GRID} vertical={false} />
              <XAxis dataKey="dia" tick={AXIS} />
              <YAxis tick={AXIS} />
              <Tooltip contentStyle={TOOLTIP} labelStyle={{ color: "hsl(var(--k-ink))" }} />
              <Area type="monotone" dataKey="minutos" stroke={BLUE} fill="url(#grad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
};

export default AdminSessionsScreen;
