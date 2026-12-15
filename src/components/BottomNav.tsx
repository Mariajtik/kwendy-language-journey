/**
 * BottomNav.tsx
 * -------------
 * Kwendi bottom navigation: five tabs, always labelled.
 * Início · Missões · Curiosidades · Histórias · Perfil
 * "Mais" (Dicionário, Caderno, Alfabeto) now lives in Perfil.
 * Targets are 48 dp, labels are 12 px, and the active tab is marked with
 * a red top bar + bold label + aria-current, never colour alone.
 */

import { useNavigate } from "react-router-dom";
import { Compass, type LucideIcon } from "lucide-react";
import KwendiIcon, { type KwendiIconName } from "@/components/icons/KwendiIcon";
import { cn } from "@/lib/utils";

export type BottomNavKey = "home" | "chest" | "curious" | "book" | "user";

type NavItem = {
  key: BottomNavKey;
  label: string;
  icon: KwendiIconName | LucideIcon;
  activeIcon?: KwendiIconName;
  route: string;
};

/* Labels stay in Portuguese until the copy is extracted into i18n (Phase 5). */
const NAV_ITEMS: NavItem[] = [
  { key: "home", label: "Início", icon: "home", route: "/home" },
  { key: "chest", label: "Missões", icon: "bau", route: "/missoes" },
  { key: "curious", label: "Curiosidades", icon: Compass, route: "/curiosidades" },
  { key: "book", label: "Histórias", icon: "livro", route: "/historias" },
  { key: "user", label: "Perfil", icon: "perfilSemCoroa", activeIcon: "perfilComCoroa", route: "/profile" },
];

interface BottomNavProps {
  active?: BottomNavKey;
}

const BottomNav = ({ active }: BottomNavProps) => {
  const navigate = useNavigate();

  return (
    <nav
      className="app-bottom-nav fixed bottom-0 left-1/2 z-30 w-full -translate-x-1/2"
      aria-label="Navegação principal"
    >
      <div className="bottom-nav-frame">
        <div className="flex items-stretch justify-around border-t border-k-line bg-k-surface px-1 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]">
          {NAV_ITEMS.map((item) => {
            const isActive = active === item.key;
            const Icon = typeof item.icon === "string" ? null : item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => navigate(item.route)}
                aria-label={item.label}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-k-md px-1 py-1",
                  "transition-colors duration-kfast focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700",
                  isActive ? "" : "hover:bg-k-paper/60",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-0 h-0.5 w-6 rounded-k-pill",
                    isActive ? "bg-k-red-600" : "bg-transparent",
                  )}
                />
                {Icon ? (
                  <Icon
                    className="h-6 w-6"
                    style={{ opacity: isActive ? 1 : 0.72 }}
                    strokeWidth={2.5}
                    aria-hidden
                  />
                ) : (
                  <KwendiIcon
                    name={isActive && item.activeIcon ? item.activeIcon : (item.icon as KwendiIconName)}
                    style={{
                      height: item.key === "user" ? 26 : 24,
                      width: "auto",
                      opacity: isActive ? 1 : 0.72,
                    }}
                  />
                )}
                <span
                  className={cn(
                    "max-w-full truncate text-center text-xs leading-4",
                    isActive ? "font-extrabold text-k-ink" : "font-bold text-k-ink-muted",
                  )}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default BottomNav;
