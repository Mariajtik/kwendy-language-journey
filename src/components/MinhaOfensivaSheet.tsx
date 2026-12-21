/**
 * MinhaOfensivaSheet — bottom sheet mostrando a chama do utilizador e da sua Tribo.
 * Sem premium: mostra apenas a própria + convite a subscrever.
 * Com premium: mostra a lista de amigos (na Iteração 3 será preenchida por dados reais).
 */
import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { X, Snowflake, Users, Flame, BarChart3, Lock } from "lucide-react";
import { useTranslation } from "react-i18next";
import KwendiIcon from "@/components/icons/KwendiIcon";
import FalaPersonagem from "@/components/personagens/FalaPersonagem";
import { useNavigate } from "react-router-dom";
import { usePremium } from "@/contexts/PremiumContext";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import SemanaOfensiva from "@/components/stats/SemanaOfensiva";
import { Button } from "@/components/kwendi/Button";
import { cn } from "@/lib/utils";

interface Props {
  aberto: boolean;
  onFechar: () => void;
  ofensiva: number;
  chamaAcesa: boolean;
  chamasCongeladas: number;
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper";

const MinhaOfensivaSheet = ({ aberto, onFechar, ofensiva, chamaAcesa, chamasCongeladas }: Props) => {
  const { t } = useTranslation();
  const { ativo: premium } = usePremium();
  const { user } = useAuth();
  const nav = useNavigate();
  const reduced = useReducedMotion();
  const nome = ((user?.user_metadata as any)?.nome as string) || user?.email?.split("@")[0] || t("chama.tu", "TU");
  const [tribo, setTribo] = useState<
    { user_id: string; nome: string | null; avatar_url: string | null; ofensiva: number; ofensiva_hoje: boolean }[]
  >([]);

  useEffect(() => {
    if (!aberto || !user || !premium) return;
    (async () => {
      const { data: fs } = await supabase
        .from("friendships")
        .select("requester_id, addressee_id, status")
        .eq("status", "accepted");
      const ids = new Set<string>();
      (fs ?? []).forEach((f: any) => {
        if (f.requester_id === user.id) ids.add(f.addressee_id);
        else if (f.addressee_id === user.id) ids.add(f.requester_id);
      });
      if (ids.size === 0) return setTribo([]);
      const { data } = await supabase
        .from("public_streaks")
        .select("user_id, nome, avatar_url, ofensiva, ofensiva_hoje")
        .in("user_id", Array.from(ids));
      setTribo(((data ?? []) as any).sort((a: any, b: any) => b.ofensiva - a.ofensiva));
    })();
  }, [aberto, user, premium]);

  /* Kwendi ao lado dos detalhes: fala do estado da chama e do próximo marco. */
  const MARCOS = [7, 30];
  const proximoMarco = MARCOS.find((m) => m > ofensiva);
  const emMarco = chamaAcesa && MARCOS.includes(ofensiva);
  const falaKwendi =
    ofensiva <= 0
      ? chamaAcesa
        ? "Faz uma lição hoje para manteres a chama acesa."
        : "A tua chama está apagada. Faz uma lição para a acender."
      : emMarco
        ? `${ofensiva} dias seguidos! Kwendi celebra contigo.`
        : proximoMarco
          ? `${ofensiva} ${ofensiva === 1 ? "dia" : "dias"} de chama. Faltam ${proximoMarco - ofensiva} para o marco de ${proximoMarco} dias.`
          : `${ofensiva} dias de chama. Continua — cada dia conta.`;

  return (
    <AnimatePresence>
      {aberto && (
        <motion.div
          className="fixed inset-0 z-[60] grid place-items-end sm:place-items-center bg-k-scrim/60"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : undefined }}
          onClick={onFechar}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t("chama.titulo", "Minha chama")}
            onClick={(e) => e.stopPropagation()}
            initial={reduced ? false : { y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { y: 60, opacity: 0 }}
            transition={reduced ? { duration: 0 } : undefined}
            className="w-full sm:max-w-md bg-k-paper rounded-t-k-lg sm:rounded-k-lg p-5 border-t-2 sm:border-2 border-k-line shadow-k-overlay max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="k-h3 text-k-ink">{t("chama.titulo", "Minha chama")}</h3>
              <button
                onClick={onFechar}
                aria-label={t("comum.fechar", "Fechar")}
                className={cn(
                  "w-12 h-12 -mr-2 grid place-items-center rounded-k-pill text-k-ink-muted hover:bg-k-sunken hover:text-k-ink",
                  focusRing,
                )}
              >
                <X className="w-5 h-5" strokeWidth={2.5} aria-hidden />
              </button>
            </div>

            <FalaPersonagem
              personagem="kwendi"
              corRotulo="text-k-red-700"
              tamanho="md"
              fala={falaKwendi}
              className="mb-4"
            />

            {/* Card próprio */}
            <div className="rounded-k-lg border-2 border-k-line bg-k-surface shadow-[0_4px_0_hsl(var(--k-line))] p-4 mb-4 flex items-center gap-4">
              <KwendiIcon
                name={chamaAcesa ? "chamaAcesa" : "chamaApagada"}
                className="w-14 h-14"
              />
              <div className="flex-1 min-w-0">
                <p className="k-overline text-k-ink-muted">{t("chama.tu", "TU")} · {nome.toUpperCase()}</p>
                <p
                  className={cn(
                    "text-3xl font-extrabold tabular-nums",
                    chamaAcesa ? "text-k-red-700" : "text-k-ink-muted",
                  )}
                >
                  {ofensiva}
                  <span className="text-sm ml-1 font-bold">
                    {ofensiva === 1 ? t("chama.dia", "dia") : t("chama.dias", "dias")}
                  </span>
                </p>
                {chamasCongeladas > 0 && (
                  <p className="mt-1 k-caption text-k-ink-muted inline-flex items-center gap-1">
                    <Snowflake className="w-3.5 h-3.5 text-k-blue-700" aria-hidden />
                    {chamasCongeladas} {chamasCongeladas === 1 ? t("chama.chamaCongelada", "chama congelada") : t("chama.chamasCongeladas", "chamas congeladas")}
                  </p>
                )}
                {!chamaAcesa && ofensiva === 0 && (
                  <p className="mt-1 k-caption text-k-ink-muted">{t("chama.acender", "Completa uma lição hoje para acender.")}</p>
                )}
              </div>
            </div>

            {/* Faixa semanal de dias com chama (S T Q Q S S D) */}
            <div className="mb-4">
              <SemanaOfensiva />
            </div>

            {/* Acesso a Estatísticas (bloqueado sem Premium) */}
            <button
              onClick={() => {
                onFechar();
                nav(premium ? "/profile/estatisticas" : "/loja");
              }}
              className={cn(
                "w-full flex items-center gap-3 rounded-k-lg border-2 border-k-line bg-k-surface p-3 mb-4 text-left shadow-[0_3px_0_hsl(var(--k-line))] transition-colors duration-kfast hover:bg-k-paper active:translate-y-0.5 active:shadow-none motion-reduce:active:translate-y-0",
                focusRing,
              )}
            >
              <div className="w-10 h-10 rounded-k-pill flex items-center justify-center border-2 border-k-line bg-k-red-50 text-k-red-700 flex-shrink-0">
                <BarChart3 className="w-5 h-5" strokeWidth={3} aria-hidden />
              </div>
              <div className="flex-1 min-w-0">
                <p className="k-body-sm font-extrabold text-k-ink">{t("chama.estatisticas", "Estatísticas")}</p>
                <p className="k-caption text-k-ink-muted">
                  {premium ? t("chama.estatisticasVer", "Ver painel completo") : t("chama.estatisticasDesc", "XP, tempo, precisão e mapa de calor")}
                </p>
              </div>
              {premium ? (
                <Flame className="w-4 h-4 text-k-red-700 flex-shrink-0" aria-hidden />
              ) : (
                <Lock className="w-4 h-4 text-k-ink-muted flex-shrink-0" strokeWidth={3} aria-hidden />
              )}
            </button>

            {/* Tribo */}
            <div className="mb-2 flex items-center gap-2">
              <Users className="w-4 h-4 text-k-ink-muted" aria-hidden />
              <h4 className="k-body-sm font-extrabold text-k-ink">{t("chama.tribo", "Minha Tribo")}</h4>
            </div>

            {!premium ? (
              <div className="rounded-k-lg border-2 border-dashed border-k-line p-4 text-center">
                <p className="k-body-sm text-k-ink-muted mb-3">
                  {t("chama.premiumConvite", "Vê a chama dos teus amigos e desafia a Tribo com o Kwendi Premium.")}
                </p>
                <Button
                  variant="gold"
                  block
                  onClick={() => { onFechar(); nav("/loja"); }}
                >
                  {t("chama.ativarPremium", "Ativar Premium")}
                </Button>
              </div>
            ) : (
              tribo.length === 0 ? (
                <div className="rounded-k-lg border-2 border-k-line bg-k-surface p-4 text-center k-body-sm text-k-ink-muted">
                  {t("chama.semAmigos", "Ainda não tens amigos na Tribo. Adiciona-os em Comunidade → Ranking.")}
                </div>
              ) : (
                <div className="space-y-2">
                  {tribo.map((membro) => (
                    <div
                      key={membro.user_id}
                      className="flex items-center gap-3 rounded-k-lg border-2 border-k-line bg-k-surface p-3 shadow-[0_3px_0_hsl(var(--k-line))]"
                    >
                      <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-extrabold overflow-hidden bg-k-red-600 border-2 border-k-red-700 flex-shrink-0">
                        {membro.avatar_url ? (
                          <img src={membro.avatar_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          (membro.nome ?? "K")[0]?.toUpperCase()
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="k-body-sm font-extrabold text-k-ink truncate">{membro.nome ?? "Kwendian"}</p>
                        <p className="k-caption text-k-ink-muted">
                          {membro.ofensiva} dia{membro.ofensiva === 1 ? "" : "s"}
                        </p>
                      </div>
                      <Flame
                        className={cn(
                          "w-5 h-5 flex-shrink-0",
                          membro.ofensiva_hoje && membro.ofensiva > 0 ? "text-k-red-600" : "text-k-ink-subtle",
                        )}
                        aria-hidden
                      />
                    </div>
                  ))}
                </div>
              )
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MinhaOfensivaSheet;
