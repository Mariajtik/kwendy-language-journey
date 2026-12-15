/**
 * DefinicoesScreen — lista principal de definições.
 * Acessível apenas via o ícone de engrenagem no Perfil.
 */
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Accessibility, Bell, ChevronRight, Globe, Info, LogOut, User as UserIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import DefHeader from "@/screens/definicoes/_DefHeader";
import SairConfirmModal from "@/screens/definicoes/SairConfirmModal";
import { Card } from "@/components/kwendi/Card";
import { cn } from "@/lib/utils";

const DefinicoesScreen = () => {
  const nav = useNavigate();
  const { t } = useTranslation();
  const reduce = useReducedMotion() ?? false;
  const [sairAberto, setSairAberto] = useState(false);

  const items = [
    { icon: UserIcon, label: t("def.conta", "Conta"), onClick: () => nav("/profile/conta") },
    { icon: Bell, label: t("def.notificacoes", "Notificações"), onClick: () => nav("/profile/notificacoes") },
    { icon: Accessibility, label: t("def.acessibilidade", "Acessibilidade"), onClick: () => nav("/profile/acessibilidade") },
    { icon: Globe, label: t("def.idioma", "Idioma do App"), onClick: () => nav("/profile/idioma") },
    { icon: Info, label: t("def.sobre", "Sobre o Kwendi"), onClick: () => nav("/profile/sobre") },
    { icon: LogOut, label: t("def.sair", "Sair"), destructive: true, onClick: () => setSairAberto(true) },
  ] as const;

  return (
    <motion.div
      className="app-shell app-shell--reading k-paper-grain"
      style={{ minHeight: "100dvh" }}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      <DefHeader titulo={t("def.titulo", "Definições")} subtitulo={t("def.subtitulo", "Preferências e conta")} />
      <div className="px-4 py-5 pb-32">
        <Card tone="flat" className="overflow-hidden divide-y divide-k-line">
          {items.map((item) => {
            const destructive = "destructive" in item && item.destructive;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className={cn(
                  "flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-kfast hover:bg-k-paper focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-inset",
                  destructive ? "text-k-red-700" : "text-k-ink",
                )}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <item.icon
                    className={cn("h-5 w-5 shrink-0", destructive ? "text-k-red-700" : "text-k-ink-muted")}
                    strokeWidth={2.5}
                    aria-hidden
                  />
                  <span className="k-body font-extrabold">{item.label}</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-k-ink-subtle" aria-hidden />
              </button>
            );
          })}
        </Card>
      </div>

      <SairConfirmModal aberto={sairAberto} onFechar={() => setSairAberto(false)} />
    </motion.div>
  );
};

export default DefinicoesScreen;
