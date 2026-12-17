import { useEffect, useState } from "react";
import { getAdminDataSource, type ProgressStats } from "@/admin/dataSource";
import { StatCard } from "@/components/admin/StatCard";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

const AXIS = { fill: "hsl(var(--k-ink-subtle))", fontSize: 12 };
const GRID = "hsl(var(--k-line))";
const RED = "hsl(var(--k-red-500))";
const TOOLTIP = {
  background: "hsl(var(--k-surface))",
  border: "1px solid hsl(var(--k-line))",
  borderRadius: 12,
  color: "hsl(var(--k-ink))",
};

const AdminProgressScreen = () => {
  const ds = getAdminDataSource();
  const [prog, setProg] = useState<ProgressStats | null>(null);

  useEffect(() => {
    ds.getProgress().then(setProg);
  }, [ds]);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-extrabold text-k-ink">Progresso</h1>
        <p className="k-body-sm text-k-ink-muted">XP, diamantes, streak e conclusão de secções.</p>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="XP total" value={prog?.xpTotal ?? 0} />
        <StatCard label="Diamantes" value={prog?.diamantes ?? 0} />
        <StatCard label="Streak" value={prog?.streak ?? 0} hint="ofensiva atual" />
        <StatCard label="Secções completas" value={prog?.seccoesCompletas ?? 0} hint={`Unidade: ${prog?.unidadeAtual ?? "—"}`} />
      </div>

      <section className="rounded-k-lg border-2 border-k-line bg-k-surface p-5 shadow-[0_3px_0_hsl(var(--k-line))]">
        <h2 className="k-body-sm font-extrabold text-k-ink-muted mb-4">Secções completas por módulo</h2>
        <div className="h-72">
          <ResponsiveContainer>
            <BarChart data={prog?.moduloProgresso ?? []}>
              <CartesianGrid stroke={GRID} vertical={false} />
              <XAxis dataKey="modulo" tick={AXIS} />
              <YAxis tick={AXIS} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP} labelStyle={{ color: "hsl(var(--k-ink))" }} />
              <Bar dataKey="completas" fill={RED} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
};

export default AdminProgressScreen;
