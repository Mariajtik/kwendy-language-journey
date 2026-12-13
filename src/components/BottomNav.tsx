/**
 * BottomNav.tsx
 * -------------
 * Kwendi bottom navigation: six tabs, always labelled.
 * Início · Missões · Curiosidades · Histórias · Mais · Perfil
 * "Mais" holds the remaining destinations (Dicionário, Caderno, Alfabeto)
 * in a small popover. Targets are 48 dp, the active tab is marked with
 * colour + label weight + aria-current, never colour alone.
 */

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Compass, type LucideIcon } from "lucide-react";
import KwendiIcon, { type KwendiIconName } from "@/components/icons/KwendiIcon";

export type BottomNavKey = "home" | "chest" | "curious" | "book" | "user" | "more";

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
  { key: "more", label: "Mais", icon: "maisop", route: "" },
  { key: "user", label: "Perfil", icon: "perfilSemCoroa", activeIcon: "perfilComCoroa", route: "/profile" },
];

const MORE_OPTIONS = [
  { label: "Dicionário", route: "/dicionario" },
  { label: "Caderno", route: "/secao/caderno" },
  { label: "Alfabeto", route: "/secao/alfabeto" },
];

interface BottomNavProps {
  active?: BottomNavKey;
}

const BottomNav = ({ active }: BottomNavProps) => {
  const navigate = useNavigate();
  const navItems = NAV_ITEMS;
  const moreOptions = MORE_OPTIONS;
  const [moreOpen, setMoreOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!moreOpen) return;
    const handler = (e: PointerEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setMoreOpen(false);
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [moreOpen]);

  useEffect(() => {
    if (active !== "more") setMoreOpen(false);
  }, [active]);

  return (
    <nav className="app-bottom-nav fixed bottom-0 left-1/2 z-30 w-full -translate-x-1/2" aria-label="Navegação principal">
      <div className="bottom-nav-frame relative" ref={wrapperRef}>
        <AnimatePresence>
          {moreOpen && (
            <motion.div
              key="more-popover"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="absolute bottom-[76px] left-2 right-2 sm:left-auto sm:right-2 sm:w-64"
            >
              <div className="overflow-hidden rounded-k-lg border border-k-line bg-k-surface p-1.5 shadow-k-overlay">
                {moreOptions.map((opt, i) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      navigate(opt.route);
                    }}
                    className={`flex min-h-12 w-full items-center rounded-k-md px-3 text-left k-body-sm text-k-ink transition-colors duration-kfast hover:bg-k-paper active:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 ${
                      i > 0 ? "mt-0.5" : ""
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-stretch justify-around border-t border-k-line bg-k-surface px-1 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]">
          {navItems.map((item) => {
            const isMore = item.key === "more";
            const isActive = active === item.key || (isMore && moreOpen);
            const isUser = item.key === "user";
            const Icon = typeof item.icon === "string" ? null : item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => (isMore ? setMoreOpen((v) => !v) : navigate(item.route))}
                aria-label={item.label}
                aria-current={isActive ? "page" : undefined}
                aria-expanded={isMore ? moreOpen : undefined}
                aria-haspopup={isMore ? "true" : undefined}
                className={`group flex min-h-12 min-w-0 flex-1 flex-col items-center justify-end gap-1 rounded-k-md px-0 pt-1 pb-0.5 transition-colors duration-kfast focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 ${
                  isActive ? "bg-k-paper" : "hover:bg-k-paper/60"
                }`}
              >
                {Icon ? (
                  <Icon className="h-6 w-6" style={{ opacity: isActive ? 1 : 0.72 }} strokeWidth={2.5} aria-hidden />
                ) : (
                  <KwendiIcon
                    name={isActive && item.activeIcon ? item.activeIcon : (item.icon as KwendiIconName)}
                    style={{
                      height: isUser ? 26 : 24,
                      width: "auto",
                      opacity: isActive ? 1 : 0.72,
                    }}
                  />
                )}
                <span
                  className={`max-w-full text-center text-[0.5625rem] leading-[1.15] tracking-[-0.045em] min-[340px]:text-[0.625rem] min-[340px]:tracking-[-0.01em] min-[420px]:text-[0.6875rem] ${
                    isActive ? "font-extrabold text-k-ink" : "font-bold text-k-ink-muted"
                  }`}
                >
                  {item.label}
                </span>
                <span
                  aria-hidden
                  className={`h-1 w-5 rounded-k-pill transition-colors duration-kfast ${
                    isActive ? "bg-k-red-600" : "bg-transparent"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default BottomNav;
