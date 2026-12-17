import { Navigate } from "react-router-dom";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";

export const RequireAdmin = ({ children }: { children: ReactNode }) => {
  const { authed, checking } = useAdminAuth();
  if (checking) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-k-paper text-k-ink-muted" role="status" aria-label="A verificar acesso">
        <Loader2 className="w-6 h-6 animate-spin motion-reduce:animate-none text-k-red-600" aria-hidden />
      </div>
    );
  }
  if (!authed) return <Navigate to="/grupo16Kwendi/login" replace />;
  return <>{children}</>;
};
