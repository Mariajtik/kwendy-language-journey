/**
 * AdminTestingBanner.tsx
 * ----------------------
 * Barra flutuante visível quando o admin está a navegar o app em "modo teste".
 * Permite voltar rapidamente ao painel; nenhuma métrica é registada enquanto ativo.
 */

import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { isAdminTesting, stopAdminTesting } from "@/lib/adminTesting";

export const AdminTestingBanner = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [active, setActive] = useState(false);

  useEffect(() => {
    setActive(isAdminTesting());
  }, [location.pathname]);

  // Não mostra dentro das próprias rotas admin.
  if (!active) return null;
  if (location.pathname.startsWith("/grupo16Kwendi")) return null;

  const back = () => {
    stopAdminTesting();
    navigate("/grupo16Kwendi/dashboard");
  };

  return (
    <div
      className="fixed bottom-4 left-1/2 z-[9999] -translate-x-1/2 rounded-k-pill border-2 border-k-line bg-k-surface px-3 py-2 shadow-k-overlay"
      style={{ pointerEvents: "auto" }}
    >
      <div className="flex items-center gap-2 k-caption text-k-ink">
        <ShieldAlert className="h-4 w-4 text-k-yellow-700" aria-hidden />
        <span>Modo teste do admin — sessão não contabilizada</span>
        <button
          onClick={back}
          className="ml-2 inline-flex min-h-12 items-center gap-1 rounded-k-pill border-2 border-k-yellow-700 bg-k-yellow-500 px-3 k-caption font-extrabold text-k-yellow-800 transition-colors duration-kfast hover:brightness-[0.97] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-surface"
        >
          <ArrowLeft className="h-3 w-3" aria-hidden />
          Voltar ao admin
        </button>
      </div>
    </div>
  );
};
