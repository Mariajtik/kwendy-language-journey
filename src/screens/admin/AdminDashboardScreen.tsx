import { useEffect, useState } from "react";
import {
  getAdminDataSource,
  type AdminUser,
  type SessionStats,
  type ProgressStats,
  type AchievementStats,
  type OverviewStats,
} from "@/admin/dataSource";
import { StatCard } from "@/components/admin/StatCard";
import { Users, Clock, Sparkles, Flame, EyeOff, AlertTriangle, TrendingUp, Info } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const fmtDuration = (ms: number) => {
  if (!ms) return "0m";
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  if (h) return `${h}h ${m % 60}m`;
  if (m) return `${m}m ${s % 60}s`;
  return `${s}s`;
};

const AXIS = { stroke: "hsl(var(--k-ink-subtle))", fontSize: 12 };
const GRID = "hsl(var(--k-line))";
const CRIMSON = "hsl(var(--k-red-500))";
const COLORS = [
  CRIMSON,
  "hsl(var(--k-blue-500))",
  "hsl(var(--k-green-500))",
  "hsl(var(--k-yellow-500))",
  "hsl(var(--k-purple-500))",
];
const TOOLTIP = {
  background: "hsl(var(--k-surface))",
  border: "1px solid hsl(var(--k-line))",
  borderRadius: 12,
  color: "hsl(var(--k-ink))",
};
const CARD = "rounded-k-lg border-2 border-k-line bg-k-surface p-5 shadow-[0_3px_0_hsl(var(--k-line))]";
const CARD_TITLE = "k-body-sm font-extrabold text-k-ink-muted mb-4";

const AdminDashboardScreen = () => {
  const ds = getAdminDataSource();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [prog, setProg] = useState<ProgressStats | null>(null);
  const [sess, setSess] = useState<SessionStats | null>(null);
  const [ach, setAch] = useState<AchievementStats | null>(null);
  const [ov, setOv] = useState<OverviewStats | null>(null);

  useEffect(() => {
    (async () => {
      const [u, p, s, a, o] = await Promise.all([
        ds.listUsers(),
        ds.getProgress(),
        ds.getSessions(),
        ds.getAchievements(),
        ds.getOverview(),
      ]);
      setUsers(u);
      setProg(p);
      setSess(s);
      setAch(a);
      setOv(o);
    })();
  }, [ds]);

  const nivelDist = (() => {
    const map = new Map<string, number>();
    for (const u of users) map.set(u.nivel, (map.get(u.nivel) ?? 0) + 1);
    return [...map.entries()].map(([nivel, valor]) => ({ nivel, valor }));
  })();

  const retencao = ov && ov.totalCadastrados > 0
    ? Math.round((ov.ativosHoje / ov.totalCadastrados) * 100)
    : 0;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-extrabold text-k-ink">Visão geral</h1>
        <p className="k-body-sm text-k-ink-muted">Estatísticas do app em tempo real.</p>
      </header>

      {/* Cards críticos */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard label="Cadastrados" value={ov?.totalCadastrados ?? 0} icon={<Users className="h-4 w-4" aria-hidden />} />
        <StatCard
          label="Modo furtivo"
          value={`${ov?.stealthAtivosAgora ?? 0} / ${ov?.totalStealth ?? 0}`}
          hint="ativos / total"
          icon={<EyeOff className="h-4 w-4" aria-hidden />}
        />
        <StatCard label="Premium ativos" value={ov?.premiumAtivos ?? 0} icon={<Sparkles className="h-4 w-4" aria-hidden />} />
        <StatCard label="Ativos hoje" value={sess?.ativosHoje ?? 0} icon={<Flame className="h-4 w-4" aria-hidden />} />
        <StatCard
          label="Tempo médio"
          value={fmtDuration(sess?.tempoMedioMs ?? 0)}
          icon={<Clock className="h-4 w-4" aria-hidden />}
        />
        <StatCard label="Retenção" value={`${retencao}%`} hint="ativos hoje ÷ cadastrados" icon={<TrendingUp className="h-4 w-4" aria-hidden />} />
      </div>

      {/* Faixa de alertas */}
      {ov && ov.alertas.length > 0 && (
        <section className="space-y-2">
          {ov.alertas.map((a, i) => {
            const styles =
              a.nivel === "warn"
                ? "border-k-yellow-500 bg-k-yellow-50 text-k-yellow-800"
                : a.nivel === "danger"
                  ? "border-k-red-500 bg-k-red-50 text-k-red-700"
                  : "border-k-line bg-k-surface text-k-ink-muted";
            const Icon = a.nivel === "info" ? Info : AlertTriangle;
            return (
              <div key={i} className={`flex items-start gap-2 rounded-k-md border-2 px-4 py-3 k-body-sm ${styles}`}>
                <Icon className="h-4 w-4 mt-0.5 shrink-0" aria-hidden />
                <span>{a.texto}</span>
              </div>
            );
          })}
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className={`lg:col-span-2 ${CARD}`}>
          <h2 className={CARD_TITLE}>Sessões — últimos 30 dias</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <LineChart data={sess?.porDia ?? []}>
                <CartesianGrid stroke={GRID} vertical={false} />
                <XAxis dataKey="dia" tick={AXIS} tickFormatter={(d) => d.slice(5)} />
                <YAxis tick={AXIS} allowDecimals={false} />
                <Tooltip contentStyle={TOOLTIP} labelStyle={{ color: "hsl(var(--k-ink))" }} />
                <Line type="monotone" dataKey="sessoes" stroke={CRIMSON} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className={CARD}>
          <h2 className={CARD_TITLE}>Signup vs Modo furtivo</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={ov?.porTipo ?? []} dataKey="total" nameKey="tipo" outerRadius={80} label>
                  {(ov?.porTipo ?? []).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Legend wrapperStyle={{ fontSize: 12, color: "hsl(var(--k-ink))" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className={CARD}>
          <h2 className={CARD_TITLE}>Top províncias / países</h2>
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={(ov?.porRegiao ?? []).slice(0, 10)} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid stroke={GRID} horizontal={false} />
                <XAxis type="number" tick={AXIS} allowDecimals={false} />
                <YAxis type="category" dataKey="regiao" tick={AXIS} width={110} />
                <Tooltip contentStyle={TOOLTIP} labelStyle={{ color: "hsl(var(--k-ink))" }} />
                <Bar dataKey="total" fill={CRIMSON} radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className={CARD}>
          <h2 className={CARD_TITLE}>Motivações de aprendizagem</h2>
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={ov?.porMotivacao ?? []}>
                <CartesianGrid stroke={GRID} vertical={false} />
                <XAxis dataKey="motivo" tick={AXIS} interval={0} angle={-15} textAnchor="end" height={60} />
                <YAxis tick={AXIS} allowDecimals={false} />
                <Tooltip contentStyle={TOOLTIP} labelStyle={{ color: "hsl(var(--k-ink))" }} />
                <Bar dataKey="total" fill="hsl(var(--k-green-500))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className={CARD}>
          <h2 className={CARD_TITLE}>Novos registos — últimos 30 dias</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <LineChart data={ov?.novosPorDia ?? []}>
                <CartesianGrid stroke={GRID} vertical={false} />
                <XAxis dataKey="dia" tick={AXIS} tickFormatter={(d) => d.slice(5)} />
                <YAxis tick={AXIS} allowDecimals={false} />
                <Tooltip contentStyle={TOOLTIP} labelStyle={{ color: "hsl(var(--k-ink))" }} />
                <Line type="monotone" dataKey="total" stroke="hsl(var(--k-yellow-500))" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className={CARD}>
          <h2 className={CARD_TITLE}>Distribuição por nível</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={nivelDist} dataKey="valor" nameKey="nivel" outerRadius={80} label>
                  {nivelDist.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Legend wrapperStyle={{ fontSize: 12, color: "hsl(var(--k-ink))" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className={CARD}>
          <h2 className={CARD_TITLE}>XP por usuário (top 10)</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={[...users].sort((a, b) => b.xp - a.xp).slice(0, 10)}>
                <CartesianGrid stroke={GRID} vertical={false} />
                <XAxis dataKey="nome" tick={AXIS} />
                <YAxis tick={AXIS} />
                <Tooltip contentStyle={TOOLTIP} labelStyle={{ color: "hsl(var(--k-ink))" }} />
                <Bar dataKey="xp" fill={CRIMSON} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className={CARD}>
          <h2 className={CARD_TITLE}>Secções completas por módulo</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={prog?.moduloProgresso ?? []}>
                <CartesianGrid stroke={GRID} vertical={false} />
                <XAxis dataKey="modulo" tick={AXIS} />
                <YAxis tick={AXIS} allowDecimals={false} />
                <Tooltip contentStyle={TOOLTIP} labelStyle={{ color: "hsl(var(--k-ink))" }} />
                <Bar dataKey="completas" fill="hsl(var(--k-blue-500))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {ach && (
        <section className={CARD}>
          <h2 className={CARD_TITLE}>Conquistas globais</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="k-overline text-k-ink-muted">Ancião</div>
              <div className="font-mono text-lg text-k-ink">{ach.ancao ? "Desbloqueado" : "Bloqueado"}</div>
            </div>
            <div>
              <div className="k-overline text-k-ink-muted">Nivelamento</div>
              <div className="font-mono text-lg text-k-ink">
                {ach.percentagemNivelamento != null ? `${ach.percentagemNivelamento}%` : "—"}
              </div>
            </div>
            <div>
              <div className="k-overline text-k-ink-muted">Missões</div>
              <div className="font-mono text-lg text-k-ink">{ach.missoesConcluidas}</div>
            </div>
            <div>
              <div className="k-overline text-k-ink-muted">Caderno</div>
              <div className="font-mono text-lg text-k-ink">{ach.cadernoGuardadas}</div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default AdminDashboardScreen;
