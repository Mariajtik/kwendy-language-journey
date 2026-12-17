import { useEffect, useMemo, useState } from "react";
import { getAdminDataSource, type AdminUser } from "@/admin/dataSource";
import { Download, Search } from "lucide-react";
import { cn } from "@/lib/utils";

const toCSV = (rows: AdminUser[]) => {
  const header = [
    "id", "tipo", "nome", "email", "regiao", "pais", "motivacao",
    "nivel", "xp", "diamantes", "streak", "premium",
    "cadastradoEm", "stealthAtivo", "stealthExpiraEm", "resultadoNivelamento",
  ];
  const escape = (v: unknown) => {
    const s = v == null ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [
    header.join(","),
    ...rows.map((r) => header.map((k) => escape((r as any)[k])).join(",")),
  ].join("\n");
};

type Filter = "todos" | "signup" | "stealth" | "premium" | "expirando";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper";

const AdminUsersScreen = () => {
  const ds = getAdminDataSource();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("todos");

  useEffect(() => {
    ds.listUsers().then(setUsers);
  }, [ds]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    const now = Date.now();
    return users.filter((u) => {
      if (filter === "signup" && u.tipo !== "signup") return false;
      if (filter === "stealth" && u.tipo !== "stealth") return false;
      if (filter === "premium" && !u.premium) return false;
      if (filter === "expirando") {
        if (!u.stealthExpiraEm) return false;
        const t = Date.parse(u.stealthExpiraEm);
        if (!(t > now && t - now <= 86400000)) return false;
      }
      if (!term) return true;
      return (
        u.nome.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term) ||
        u.nivel.toLowerCase().includes(term) ||
        (u.regiao ?? "").toLowerCase().includes(term)
      );
    });
  }, [users, q, filter]);

  const fmtExpira = (iso: string | null) => {
    if (!iso) return null;
    const dias = Math.ceil((Date.parse(iso) - Date.now()) / 86400000);
    if (dias < 0) return { txt: "expirado", danger: true };
    if (dias <= 1) return { txt: `${dias}d`, danger: true };
    return { txt: `${dias}d`, danger: false };
  };

  const exportCSV = () => {
    const blob = new Blob([toCSV(filtered)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kwendi-usuarios-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const chips: { id: Filter; label: string }[] = [
    { id: "todos", label: "Todos" },
    { id: "signup", label: "Cadastrados" },
    { id: "stealth", label: "Furtivo" },
    { id: "premium", label: "Premium" },
    { id: "expirando", label: "Furtivo expirando" },
  ];

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-k-ink">Usuários</h1>
          <p className="k-body-sm text-k-ink-muted">{filtered.length} de {users.length} registados</p>
        </div>
        <button
          onClick={exportCSV}
          className={cn(
            "flex min-h-12 items-center gap-2 rounded-k-md border-2 border-k-line bg-k-surface px-4 k-body-sm font-bold text-k-ink shadow-[0_3px_0_hsl(var(--k-line))] transition-colors duration-kfast hover:bg-k-paper active:translate-y-0.5 active:shadow-none motion-reduce:active:translate-y-0",
            focusRing,
          )}
        >
          <Download className="h-4 w-4" aria-hidden /> Exportar CSV
        </button>
      </header>

      <div className="flex flex-wrap gap-2">
        {chips.map((c) => (
          <button
            key={c.id}
            onClick={() => setFilter(c.id)}
            aria-pressed={filter === c.id}
            className={cn(
              "min-h-12 rounded-k-pill px-4 k-caption font-extrabold transition-colors duration-kfast border-2",
              focusRing,
              filter === c.id
                ? "border-k-red-700 bg-k-red-600 text-white shadow-[0_3px_0_hsl(var(--k-red-700))]"
                : "border-k-line bg-k-surface text-k-ink-muted hover:bg-k-paper hover:text-k-ink",
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-k-ink-muted" aria-hidden />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Pesquisar por nome, email, nível ou região…"
          aria-label="Pesquisar usuários"
          className="w-full min-h-12 rounded-k-md border-2 border-k-line bg-k-surface pl-11 pr-4 k-body-sm text-k-ink placeholder:text-k-ink-subtle outline-none focus-visible:border-k-red-500 focus-visible:ring-[3px] focus-visible:ring-k-blue-700 transition-colors"
        />
      </div>

      <div className="overflow-x-auto rounded-k-lg border-2 border-k-line bg-k-surface shadow-[0_3px_0_hsl(var(--k-line))]">
        <table className="min-w-full text-sm">
          <thead className="bg-k-sunken k-overline text-k-ink-muted">
            <tr>
              <th className="text-left px-4 py-3">Tipo</th>
              <th className="text-left px-4 py-3">Nome</th>
              <th className="text-left px-4 py-3">Email</th>
              <th className="text-left px-4 py-3">Região</th>
              <th className="text-left px-4 py-3">Motivação</th>
              <th className="text-left px-4 py-3">Nível</th>
              <th className="text-right px-4 py-3">XP</th>
              <th className="text-right px-4 py-3">Diam.</th>
              <th className="text-right px-4 py-3">Streak</th>
              <th className="text-right px-4 py-3">Furtivo expira</th>
              <th className="text-center px-4 py-3">Premium</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => {
              const exp = fmtExpira(u.stealthExpiraEm);
              const tipoBadge =
                u.tipo === "stealth"
                  ? "border-k-yellow-500 bg-k-yellow-50 text-k-yellow-800"
                  : u.tipo === "signup"
                    ? "border-k-green-500 bg-k-green-50 text-k-green-800"
                    : "border-k-line bg-k-sunken text-k-ink-muted";
              const tipoTxt = u.tipo === "stealth" ? "Furtivo" : u.tipo === "signup" ? "Signup" : "Local";
              return (
                <tr key={u.id} className="border-t border-k-line hover:bg-k-paper">
                  <td className="px-4 py-3">
                    <span className={`rounded-k-pill border px-2 py-0.5 k-caption font-bold ${tipoBadge}`}>{tipoTxt}</span>
                  </td>
                  <td className="px-4 py-3 text-k-ink">{u.nome}</td>
                  <td className="px-4 py-3 text-k-ink-muted">{u.email}</td>
                  <td className="px-4 py-3 text-k-ink-muted">{u.regiao ?? "—"}</td>
                  <td className="px-4 py-3 text-k-ink-muted max-w-[220px] truncate" title={u.motivacao ?? ""}>
                    {u.motivacao ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-k-ink-muted">{u.nivel}</td>
                  <td className="px-4 py-3 text-right font-mono text-k-ink">{u.xp}</td>
                  <td className="px-4 py-3 text-right font-mono text-k-ink">{u.diamantes}</td>
                  <td className="px-4 py-3 text-right font-mono text-k-ink">{u.streak}</td>
                  <td className="px-4 py-3 text-right font-mono">
                    {exp ? (
                      <span className={exp.danger ? "text-k-red-700 font-bold" : "text-k-ink-muted"}>{exp.txt}</span>
                    ) : (
                      <span className="text-k-ink-subtle">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {u.premium ? (
                      <span className="rounded-k-pill border border-k-yellow-500 bg-k-yellow-50 px-2 py-0.5 k-caption font-bold text-k-yellow-800">Sim</span>
                    ) : (
                      <span className="text-k-ink-subtle">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={11} className="px-4 py-8 text-center text-k-ink-muted">
                  Sem resultados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsersScreen;
