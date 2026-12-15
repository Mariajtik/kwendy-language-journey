/**
 * MissoesScreen — tela principal de Missões & Conquistas.
 * Duas abas: Missões (diárias/semanais/especiais) e Conquistas (grid de badges).
 */
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Clock, Sparkles } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import suzanaAsset from "@/assets/characters/suzana.jpg.asset.json";
import bauComum from "@/assets/missoes/bau-comum-fechado.png.asset.json";
import bauRaro from "@/assets/missoes/bau-raro-fechado.png.asset.json";
import bauLendario from "@/assets/missoes/bau-lendario-fechado.png.asset.json";
import HeaderRecursos from "@/components/missoes/HeaderRecursos";
import MissaoCard from "@/components/missoes/MissaoCard";
import MinhaOfensivaSheet from "@/components/MinhaOfensivaSheet";
import { useOfensiva } from "@/hooks/useOfensiva";
import RecompensaModal from "@/components/missoes/RecompensaModal";
import BauModal from "@/components/missoes/BauModal";
import ConquistaCard from "@/components/missoes/ConquistaCard";
import ConquistaModal from "@/components/missoes/ConquistaModal";
import { useMissoes, type ConquistaView } from "@/hooks/useMissoes";
import {
  proximoResetDiario,
  proximoResetSemanal,
  formatarTempoRestante,
  type Recompensa,
  type Raridade,
} from "@/data/missoes";
import {
  CATEGORIA_INFO,
  type ConquistaCategoria,
} from "@/data/conquistas";
import type { DropItem } from "@/data/recompensas";

type Aba = "missoes" | "conquistas";

const Secao = ({
  titulo,
  badge,
  children,
}: {
  titulo: string;
  badge?: React.ReactNode;
  children: React.ReactNode;
}) => (
  <section className="mb-7">
    <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
      <h2 className="k-h3 text-k-ink">{titulo}</h2>
      {badge}
    </div>
    <div className="space-y-3">{children}</div>
  </section>
);

const TimerBadge = ({ alvo, label }: { alvo: Date; label: string }) => {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const i = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(i);
  }, []);
  const restante = useMemo(() => formatarTempoRestante(alvo), [alvo, tick]);
  return (
    <span className="inline-flex items-center gap-1 k-caption text-k-ink-muted">
      <Clock className="h-4 w-4" aria-hidden /> {label} {restante}
    </span>
  );
};

const MissoesScreen = () => {
  const m = useMissoes();
  const [aba, setAba] = useState<Aba>("missoes");
  const [recompensa, setRecompensa] = useState<{ r: Recompensa; titulo: string } | null>(null);
  const [bau, setBau] = useState<{ raridade: Raridade; drops: DropItem[] } | null>(null);
  const [conquista, setConquista] = useState<ConquistaView | null>(null);
  const [ofensivaOpen, setOfensivaOpen] = useState(false);
  const { estado: ofensivaEstado } = useOfensiva();

  const handleResgatarMissao = (id: string, titulo: string) => {
    const r = m.resgatarRecompensa(id);
    if (r) setRecompensa({ r, titulo });
  };

  const abrirBau = (raridade: Raridade) => {
    const drops = m.abrirBau(raridade);
    if (drops) setBau({ raridade, drops });
  };

  const handleResgatarConquista = (id: string) => {
    const c = m.conquistas.find((x) => x.id === id);
    if (!c) return;
    m.resgatarConquista(id);
    setConquista(null);
    setRecompensa({ r: c.recompensa, titulo: c.titulo });
  };

  // Sincroniza conquista aberta com novo estado pós-resgate
  useEffect(() => {
    if (!conquista) return;
    const atualizada = m.conquistas.find((c) => c.id === conquista.id);
    if (
      atualizada &&
      (atualizada.progresso !== conquista.progresso ||
        atualizada.desbloqueada !== conquista.desbloqueada ||
        atualizada.resgatada !== conquista.resgatada)
    ) {
      setConquista(atualizada);
    }
  }, [m.conquistas, conquista]);

  const totalBaus = m.saldo.baus.comum + m.saldo.baus.raro + m.saldo.baus.lendario;

  return (
    <motion.div
      className="app-shell app-shell--wide k-paper-grain relative"
      style={{ minHeight: "100dvh" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="mx-auto w-full max-w-3xl px-4 pb-32 pt-6 sm:px-5">
        <header className="mb-4">
          <h1 className="k-h1 text-k-ink">Missões</h1>
          <p className="k-body-sm mt-1 text-k-ink-muted">
            Desafios diários, semanais e culturais.
          </p>
        </header>

        <HeaderRecursos
          xp={m.saldo.xp}
          diamantes={m.saldo.diamantes}
          baus={totalBaus}
          streak={ofensivaEstado.ofensiva}
          chamaAcesa={ofensivaEstado.chamaAcesa}
          onStreakClick={() => setOfensivaOpen(true)}
        />

        {/* Tabs */}
        <div className="mt-5 grid grid-cols-2 gap-1 rounded-k-md border border-k-line bg-k-sunken p-1">
          {(["missoes", "conquistas"] as Aba[]).map((k) => {
            const active = aba === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setAba(k)}
                aria-pressed={active}
                className={`min-h-12 rounded-k-sm px-3 k-body-sm uppercase tracking-wide transition-colors duration-kfast focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 ${
                  active ? "bg-k-surface text-k-ink shadow-k-rest" : "text-k-ink-muted hover:bg-k-surface/60"
                }`}
              >
                {k === "missoes" ? "Missões" : "Conquistas"}
              </button>
            );
          })}
        </div>

        {/* Baús disponíveis (CTA quando houver) */}
        {totalBaus > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 flex items-center gap-2 rounded-k-lg border-2 border-dashed border-k-yellow-500 bg-k-yellow-50/60 p-3"
          >
            <Sparkles className="h-5 w-5 shrink-0 text-k-yellow-700" aria-hidden />
            <p className="k-body-sm flex-1 text-k-ink">Você tem baús para abrir!</p>
            <div className="flex gap-1">
              {(
                [
                  ["comum", bauComum.url],
                  ["raro", bauRaro.url],
                  ["lendario", bauLendario.url],
                ] as [Raridade, string][]
              ).map(([r, url]) =>
                m.saldo.baus[r] > 0 ? (
                  <button
                    key={r}
                    type="button"
                    onClick={() => abrirBau(r)}
                    className="relative grid h-12 w-12 place-items-center rounded-k-md transition-colors hover:bg-k-yellow-50 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
                    aria-label={`Abrir baú ${r}`}
                  >
                    <img src={url} alt="" className="h-10 w-10 object-contain" />
                    <span className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-k-pill bg-k-ink px-1 k-caption text-k-paper">
                      {m.saldo.baus[r]}
                    </span>
                  </button>
                ) : null
              )}
            </div>
          </motion.div>
        )}

        {/* Conteúdo de abas */}
        <div className="mt-5">
          {aba === "missoes" ? (
            <>
              <Secao
                titulo="Diárias"
                badge={<TimerBadge alvo={proximoResetDiario()} label="reseta em" />}
              >
                {m.diarias.map((mi) => (
                  <MissaoCard
                    key={mi.id}
                    missao={mi}
                    onResgatar={() => handleResgatarMissao(mi.id, mi.titulo)}
                  />
                ))}
              </Secao>

              <Secao
                titulo="Semanais"
                badge={<TimerBadge alvo={proximoResetSemanal()} label="reseta em" />}
              >
                {m.semanais.map((mi) => (
                  <MissaoCard
                    key={mi.id}
                    missao={mi}
                    onResgatar={() => handleResgatarMissao(mi.id, mi.titulo)}
                  />
                ))}
              </Secao>

              <Secao titulo="Especiais">
                {m.especiais.map((mi) => (
                  <MissaoCard
                    key={mi.id}
                    missao={mi}
                    onResgatar={() => handleResgatarMissao(mi.id, mi.titulo)}
                  />
                ))}
              </Secao>
            </>
          ) : (
            <div className="space-y-6">
              <div className="px-1">
                <h2 className="k-h2 text-k-ink">Conquistas culturais</h2>
                <p className="k-body-sm mt-1 text-k-ink-muted">
                  Feitos de longo prazo — distintos das badges de missão.
                </p>
              </div>

              {/* Mascote Soba apresenta a aba */}
              <div className="flex items-center gap-3 rounded-k-lg border border-k-line bg-k-surface p-3 shadow-k-rest">
                <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-k-md bg-k-brown-50">
                  <img src={suzanaAsset.url} alt="Avó Suzana" className="h-full w-full object-cover object-top" />
                </div>
                <div className="flex-1">
                  <p className="k-body-sm font-extrabold leading-tight text-k-ink">Avó Suzana</p>
                  <p className="k-caption mt-1 leading-snug text-k-ink-muted">
                    "Cada badge é uma história. Coleciona, Kwendi!"
                  </p>
                </div>
              </div>

              {(Object.keys(CATEGORIA_INFO) as ConquistaCategoria[]).map((cat) => {
                const itens = m.conquistas.filter((c) => c.categoria === cat);
                const desb = itens.filter((c) => c.desbloqueada).length;
                return (
                  <section key={cat}>
                    <div className="mb-3 flex items-center justify-between gap-2 px-1">
                      <h2 className="k-h3 text-k-ink">
                        {CATEGORIA_INFO[cat].label}
                      </h2>
                      <span
                        className="rounded-k-pill px-2.5 py-0.5 k-caption"
                        style={{
                          background: `hsl(${CATEGORIA_INFO[cat].cor} / 0.18)`,
                          color: `hsl(${CATEGORIA_INFO[cat].cor})`,
                        }}
                      >
                        {desb}/{itens.length}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-x-2 gap-y-5">
                      {itens.map((c) => (
                        <ConquistaCard
                          key={c.id}
                          conquista={c}
                          onClick={() => setConquista(c)}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <RecompensaModal
        recompensa={recompensa?.r ?? null}
        titulo={recompensa?.titulo ? `${recompensa.titulo} ✓` : "Recompensa!"}
        onClose={() => setRecompensa(null)}
      />
      <BauModal
        raridade={bau?.raridade ?? null}
        drops={bau?.drops ?? null}
        onClose={() => setBau(null)}
      />
      <ConquistaModal
        conquista={conquista}
        onClose={() => setConquista(null)}
        onResgatar={handleResgatarConquista}
      />

      <BottomNav active="chest" />
      <MinhaOfensivaSheet
        aberto={ofensivaOpen}
        onFechar={() => setOfensivaOpen(false)}
        ofensiva={ofensivaEstado.ofensiva}
        chamaAcesa={ofensivaEstado.chamaAcesa}
        chamasCongeladas={ofensivaEstado.chamasCongeladas}
      />
    </motion.div>
  );
};

export default MissoesScreen;