import { useCallback, useEffect, useState } from "react";
import { Calendar, Flame, Trophy, UserPlus, UserCheck, Clock, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/kwendi/Button";
import { cn } from "@/lib/utils";

type PublicProfile = {
  id: string;
  nome: string | null;
  avatar_url: string | null;
  provincia: string | null;
  pais: string | null;
  created_at?: string | null;
  xp?: number;
  ofensiva?: number;
  conquistas?: string[];
};

interface PublicProfileSheetProps {
  userId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Optional data already known by the caller (e.g. from ranking). */
  seed?: Partial<PublicProfile>;
  /** Called after a friendship mutation so callers can refresh. */
  onFriendshipChange?: () => void;
}

const FALLBACK_NAME = "Aprendiz Anónimo";

function displayName(profile: PublicProfile | null, seed?: Partial<PublicProfile>) {
  const nome = profile?.nome ?? seed?.nome ?? null;
  if (!nome || !nome.trim()) return FALLBACK_NAME;
  return nome.trim();
}

function formatMemberSince(iso: string | null | undefined) {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    const txt = d.toLocaleDateString("pt-PT", { month: "long", year: "numeric" });
    return txt.charAt(0).toUpperCase() + txt.slice(1);
  } catch {
    return "—";
  }
}

function cefrBadge(xp: number) {
  if (xp >= 5000) return "Nível B2 · Guia Mwangolé";
  if (xp >= 2500) return "Nível B1 · Explorador Mwangolé";
  if (xp >= 1000) return "Nível A2 · Explorador Mwangolé";
  return "Nível A1 · Explorador Mwangolé";
}

export const PublicProfileSheet = ({
  userId,
  open,
  onOpenChange,
  seed,
  onFriendshipChange,
}: PublicProfileSheetProps) => {

  const { user } = useAuth();
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [xp, setXp] = useState<number>(seed?.xp ?? 0);
  const [streak, setStreak] = useState<number>(seed?.ofensiva ?? 0);
  const [achievements, setAchievements] = useState<string[]>(seed?.conquistas ?? []);
  const [friendship, setFriendship] = useState<
    "self" | "friend" | "pending_out" | "pending_in" | "none"
  >("none");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [acting, setActing] = useState(false);

  const isSelf = !!user && userId === user.id;

  const loadFriendship = useCallback(async () => {
    if (!user || !userId || isSelf) {
      setFriendship(isSelf ? "self" : "none");
      return;
    }
    const { data } = await supabase
      .from("friendships")
      .select("id, requester_id, addressee_id, status")
      .or(`and(requester_id.eq.${user.id},addressee_id.eq.${userId}),and(requester_id.eq.${userId},addressee_id.eq.${user.id})`)
      .maybeSingle();
    if (!data) {
      setFriendship("none");
      setPendingId(null);
      return;
    }
    setPendingId(data.id);
    if (data.status === "accepted") setFriendship("friend");
    else if (data.requester_id === user.id) setFriendship("pending_out");
    else setFriendship("pending_in");
  }, [user, userId, isSelf]);

  useEffect(() => {
    if (!open || !userId) return;
    let cancelled = false;
    // Reset all per-user state before loading the next profile.
    setProfile(null);
    setXp(seed?.xp ?? 0);
    setStreak(seed?.ofensiva ?? 0);
    setAchievements(seed?.conquistas ?? []);
    setFriendship(isSelf ? "self" : "none");
    setPendingId(null);
    setLoading(true);
    (async () => {
      try {
        const { data } = await supabase.rpc("get_public_profiles", { _ids: [userId] });
        const p = (data?.[0] ?? null) as PublicProfile | null;
        if (!cancelled) setProfile(p);

        const { data: ranking } = await supabase.rpc("listar_ranking", { _limit: 50 });
        const rankRow = (ranking ?? []).find((r: any) => r.user_id === userId);
        if (!cancelled && rankRow) {
          if (typeof rankRow.xp === "number") setXp(rankRow.xp);
          if (typeof rankRow.ofensiva === "number") setStreak(rankRow.ofensiva);
        }

        // Achievements are only readable for the signed-in user's own progress.
        if (isSelf) {
          const { data: prog } = await (supabase as any)
            .from("progresso")
            .select("conquistas")
            .eq("user_id", userId)
            .maybeSingle();
          if (!cancelled && Array.isArray(prog?.conquistas)) {
            setAchievements(prog.conquistas as string[]);
          }
        }

        await loadFriendship();
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [open, userId]);

  // Reset when closed.
  useEffect(() => {
    if (!open) {
      setProfile(null);
      setLoading(false);
    }
  }, [open]);

  useEffect(() => {
    if (seed?.xp !== undefined) setXp(seed.xp);
    if (seed?.ofensiva !== undefined) setStreak(seed.ofensiva);
    if (seed?.conquistas) setAchievements(seed.conquistas);
  }, [seed]);

  const handleFollow = async () => {
    if (!user || !userId || acting) return;
    setActing(true);
    try {
      if (friendship === "none") {
        const { error } = await supabase.rpc("enviar_pedido_amizade", { _alvo: userId });
        if (error) throw error;
        setFriendship("pending_out");
      } else if (friendship === "pending_in" && pendingId) {
        const { error } = await supabase.rpc("aceitar_pedido_amizade", { _id: pendingId });
        if (error) throw error;
        setFriendship("friend");
      } else if (friendship === "friend") {
        await supabase.from("friendships").delete().eq("id", pendingId ?? "");
        setFriendship("none");
        setPendingId(null);
      }
      onFriendshipChange?.();
      loadFriendship();
    } catch (e: any) {
      // eslint-disable-next-line no-console
      console.error(e);
    } finally {
      setActing(false);
    }
  };

  const name = displayName(profile, seed);
  const avatarUrl = profile?.avatar_url ?? seed?.avatar_url ?? null;
  const memberSince = formatMemberSince(profile?.created_at ?? seed?.created_at);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-k-lg p-0 overflow-hidden">
        <DialogHeader className="sr-only">
          <DialogTitle>Perfil de {name}</DialogTitle>
          <DialogDescription>Informações públicas do utilizador.</DialogDescription>
        </DialogHeader>

        <div className="bg-k-red-600 px-5 pt-6 pb-10 text-white">
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-4 border-white/40 bg-white/20">
              {avatarUrl ? (
                <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full w-full place-items-center text-2xl font-extrabold">
                  {name[0]?.toUpperCase()}
                </div>
              )}
            </div>
            <div className="min-w-0">
              <h2 className="k-h2 truncate text-white">{name}</h2>
              <p className="k-caption text-white/90">{cefrBadge(xp)}</p>
              <p className="k-caption mt-1 inline-flex items-center gap-1 text-white/80">
                <Calendar className="h-3.5 w-3.5" aria-hidden />
                Membro desde {memberSince}
              </p>
            </div>
          </div>
        </div>

        <div className="-mt-6 rounded-t-k-lg bg-k-surface px-5 pb-5 pt-6">
          <div className="grid grid-cols-3 gap-2 mb-4">
            <div className="rounded-k-md border border-k-line bg-k-paper p-3 text-center">
              <Flame className="mx-auto mb-1 h-5 w-5 text-k-red-600" aria-hidden />
              <div className="k-h3 k-num text-k-ink">{streak}</div>
              <div className="k-caption text-k-ink-muted">Sequência</div>
            </div>
            <div className="rounded-k-md border border-k-line bg-k-paper p-3 text-center">
              <Trophy className="mx-auto mb-1 h-5 w-5 text-k-yellow-700" aria-hidden />
              <div className="k-h3 k-num text-k-ink">{xp}</div>
              <div className="k-caption text-k-ink-muted">XP total</div>
            </div>
            <div className="rounded-k-md border border-k-line bg-k-paper p-3 text-center">
              <Trophy className="mx-auto mb-1 h-5 w-5 text-k-blue-700" aria-hidden />
              <div className="k-h3 k-num text-k-ink">{achievements.length}</div>
              <div className="k-caption text-k-ink-muted">Conquistas</div>
            </div>
          </div>

          <section className="mb-4">
            <h3 className="k-h3 mb-2 text-k-ink">Conquistas</h3>
            {achievements.length === 0 ? (
              <p className="k-body-sm text-k-ink-muted">Sem conquistas públicas.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {achievements.map((a) => (
                  <span
                    key={a}
                    className="inline-flex items-center rounded-k-pill border border-k-line bg-k-paper px-3 py-1 k-caption font-bold text-k-ink"
                  >
                    {a}
                  </span>
                ))}
              </div>
            )}
          </section>

          {!isSelf && (
            <Button
              onClick={handleFollow}
              disabled={acting || friendship === "pending_out"}
              variant={friendship === "friend" ? "secondary" : "green"}
              block
              className="min-h-12"
            >
              {friendship === "friend" && (
                <>
                  <UserCheck className="h-4 w-4" aria-hidden /> Deixar de seguir
                </>
              )}
              {friendship === "pending_out" && (
                <>
                  <Clock className="h-4 w-4" aria-hidden /> Pedido enviado
                </>
              )}
              {friendship === "pending_in" && (
                <>
                  <UserPlus className="h-4 w-4" aria-hidden /> Aceitar
                </>
              )}
              {friendship === "none" && (
                <>
                  <UserPlus className="h-4 w-4" aria-hidden /> Seguir
                </>
              )}
            </Button>
          )}

          {loading && (
            <p className="mt-3 text-center k-caption text-k-ink-muted">A carregar…</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PublicProfileSheet;