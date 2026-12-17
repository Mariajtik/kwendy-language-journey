import { useEffect, useState } from "react";
import { getAdminDataSource, type AchievementStats } from "@/admin/dataSource";
import { StatCard } from "@/components/admin/StatCard";
import { Trophy, Sparkles, BookMarked, Target } from "lucide-react";

const AdminAchievementsScreen = () => {
  const ds = getAdminDataSource();
  const [ach, setAch] = useState<AchievementStats | null>(null);

  useEffect(() => {
    ds.getAchievements().then(setAch);
  }, [ds]);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-extrabold text-k-ink">Conquistas & Premium</h1>
        <p className="k-body-sm text-k-ink-muted">Nivelamento, marcos e assinatura.</p>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Ancião"
          value={ach?.ancao ? "Sim" : "Não"}
          icon={<Trophy className="h-4 w-4" aria-hidden />}
          hint="Desbloqueia com 100% no nivelamento"
        />
        <StatCard
          label="Premium"
          value={ach?.premium ? "Ativo" : "Inativo"}
          icon={<Sparkles className="h-4 w-4" aria-hidden />}
        />
        <StatCard
          label="Missões concluídas"
          value={ach?.missoesConcluidas ?? 0}
          icon={<Target className="h-4 w-4" aria-hidden />}
        />
        <StatCard
          label="Caderno"
          value={ach?.cadernoGuardadas ?? 0}
          icon={<BookMarked className="h-4 w-4" aria-hidden />}
          hint="Palavras guardadas"
        />
      </div>

      <section className="rounded-k-lg border-2 border-k-line bg-k-surface p-5 shadow-[0_3px_0_hsl(var(--k-line))]">
        <h2 className="k-body-sm font-extrabold text-k-ink-muted mb-4">Teste de nivelamento</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <div className="k-overline text-k-ink-muted">Percentagem</div>
            <div className="font-mono text-2xl text-k-ink">
              {ach?.percentagemNivelamento != null ? `${ach.percentagemNivelamento}%` : "Não realizado"}
            </div>
          </div>
          <div>
            <div className="k-overline text-k-ink-muted">Unidade sugerida</div>
            <div className="font-mono text-2xl text-k-ink">{ach?.unidadeSugerida ?? "—"}</div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdminAchievementsScreen;
