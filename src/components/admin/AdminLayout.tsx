import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { getAdminDataSource } from "@/admin/dataSource";
import { LayoutDashboard, Users, TrendingUp, Clock, Trophy, LogOut, MapPin, ExternalLink } from "lucide-react";
import { startAdminTesting } from "@/lib/adminTesting";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/grupo16Kwendi/dashboard", label: "Visão geral", icon: LayoutDashboard },
  { to: "/grupo16Kwendi/usuarios", label: "Usuários", icon: Users },
  { to: "/grupo16Kwendi/regioes", label: "Regiões", icon: MapPin },
  { to: "/grupo16Kwendi/progresso", label: "Progresso", icon: TrendingUp },
  { to: "/grupo16Kwendi/sessoes", label: "Sessões", icon: Clock },
  { to: "/grupo16Kwendi/conquistas", label: "Conquistas", icon: Trophy },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-surface";

export const AdminLayout = () => {
  const { logout } = useAdminAuth();
  const navigate = useNavigate();
  const ds = getAdminDataSource();

  const handleLogout = () => {
    logout();
    navigate("/grupo16Kwendi/login", { replace: true });
  };

  const openAppAsTester = () => {
    startAdminTesting();
    navigate("/home");
  };

  return (
    <div className="min-h-[100dvh] bg-k-paper text-k-ink font-sans">
      <div className="flex min-h-[100dvh]">
        <aside className="w-64 shrink-0 border-r-2 border-k-line bg-k-surface flex flex-col">
          <div className="p-6 border-b-2 border-k-line">
            <div className="k-overline text-k-ink-muted">Kwendi</div>
            <div className="mt-1 k-h3 text-k-red-700">
              Painel Admin
            </div>
          </div>
          <nav className="flex-1 p-3 space-y-1">
            {nav.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  cn(
                    "flex min-h-12 items-center gap-3 rounded-k-md border-2 px-3 k-body-sm font-bold transition-colors duration-kfast",
                    focusRing,
                    isActive
                      ? "border-k-line bg-k-red-50 text-k-red-700 shadow-[0_3px_0_hsl(var(--k-line))]"
                      : "border-transparent text-k-ink-muted hover:bg-k-sunken hover:text-k-ink",
                  )
                }
              >
                <Icon className="h-4 w-4" aria-hidden />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="p-3 border-t-2 border-k-line">
            <div className="mb-3 rounded-k-md border border-k-line bg-k-sunken px-3 py-2 k-overline text-k-ink-muted">
              Fonte: {ds.kind === "localStorage" ? "LocalStorage (dispositivo atual)" : "Backend"}
            </div>
            <button
              onClick={openAppAsTester}
              className={cn(
                "mb-2 flex min-h-12 w-full items-center gap-2 rounded-k-md border-2 border-k-line bg-k-surface px-3 k-body-sm font-bold text-k-ink shadow-[0_3px_0_hsl(var(--k-line))] transition-colors duration-kfast hover:bg-k-paper active:translate-y-0.5 active:shadow-none motion-reduce:active:translate-y-0",
                focusRing,
              )}
            >
              <ExternalLink className="h-4 w-4" aria-hidden />
              Abrir app (modo teste)
            </button>
            <button
              onClick={handleLogout}
              className={cn(
                "flex min-h-12 w-full items-center gap-2 rounded-k-md px-3 k-body-sm font-bold text-k-ink-muted transition-colors duration-kfast hover:bg-k-red-50 hover:text-k-red-700",
                focusRing,
              )}
            >
              <LogOut className="h-4 w-4" aria-hidden />
              Sair
            </button>
          </div>
        </aside>
        <main className="flex-1 p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
