/**
 * MissoesScreen — hub de recompensas: Desafio Diário no topo, abas 3D e
 * Missões (diárias/semanais/especiais) + Conquistas (grid de badges).
 */
import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import BottomNav from "@/components/BottomNav";
import FalaPersonagem from "@/components/personagens/FalaPersonagem";
import { FONTE_PROVERBIOS, proverbioPara } from "@/data/proverbios";
import bauComum from "@/assets/missoes/bau-comum-fechado.png.asset.json";
import bauComumAberto from "@/assets/missoes/bau-comum-aberto.png.asset.json";
import bauRaro from "@/assets/missoes/bau-raro-fechado.png.asset.json";
import bauLendario from "@/assets/missoes/bau-lendario-fechado.png.asset.json";
import trofeu from "@/assets/missoes/trofeu.png";
import HeaderRecursos from "@/components/missoes/HeaderRecursos";
import MissaoCard from "@/components/missoes/MissaoCard";
import MinhaOfensivaSheet from "@/components/MinhaOfensivaSheet";
import { useOfensiva } from "@/hooks/useOfensiva";
import RecompensaModal from "@/components/missoes/RecompensaModal";
import BauModal from "@/components/missoes/BauModal";
import ConquistaCard from "@/components/missoes/ConquistaCard";
import ConquistaModal from "@/components/missoes/ConquistaModal";
import KwendiIcon, { type KwendiIconName } from "@/components/icons/KwendiIcon";
import { Button } from "@/components/kwendi/Button";
import { ProgressBar } from "@/components/kwendi/ProgressBar";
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

const META_DIARIA = 3;

const TABS: { id: Aba; label: string; icone: KwendiIconName }[] = [
  { id: "missoes", label: "Missões", icone: "pergaminho" },
  { id: "conquistas", label: "Conquistas", icone: "estrela" },
];

const BAUS_DISPONIVEIS: { raridade: Raridade; url: string; nome: string }[] = [
  { raridade: "comum", url: bauComum.url, nome: "Comum" },
  { raridade: "raro", url: bauRaro.url, nome: "Raro" },
  { raridade: "lendario", url: bauLendario.url, nome: "Lendário" },
];

const Secao = ({
  id,
  titulo,
  badge,
  children,
}: {
  id?: string;
  titulo: string;
  badge?: React.ReactNode;
  children: React.ReactNode;
}) => (
  <section id={id} className="mb-7 scroll-mt-4">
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
      <KwendiIcon name="relogio" className="h-4 w-4" /> {label} {restante}
    </span>
  );
};

const MissoesScreen = () => {
  const m = useMissoes();
  const reduce = useReducedMotion() ?? false;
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

  // Placar do Colecionador — álbum de conquistas
  const totalConquistas = m.conquistas.length;
  const conquistasDesbloqueadas = m.conquistas.filter((c) => c.desbloqueada).length;
  const conquistasPorResgatar = m.conquistas.filter((c) => c.desbloqueada && !c.resgatada).length;
  const pctAlbum =
    totalConquistas > 0 ? Math.round((conquistasDesbloqueadas / totalConquistas) * 100) : 0;

  // Avó Suzana entrega um provérbio conforme o progresso do explorador.
  const proverbio = proverbioPara(conquistasDesbloqueadas);

  // Desafio Diário: 3 missões diárias concluídas abrem o Baú do Dia.
  const diariasConcluidas = m.diarias.filter((d) => d.concluida).length;
  const bauDoDiaPronto = diariasConcluidas >= META_DIARIA;
  const premiosDiarios = m.diarias.some((d) => d.concluida && !d.resgatada);
  const desafioPct = Math.min(100, (diariasConcluidas / META_DIARIA) * 100);

  const irParaDiarias = () => {
    setAba("missoes");
    document
      .getElementById("diarias")
      ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  return (
    <motion.div
      className="app-shell app-shell--wide k-paper-grain relative"
      style={{ minHeight: "100dvh" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="mx-auto w-full max-w-3xl px-4 pb-32 pt-6 sm:px-5">
        <HeaderRecursos
          xp={m.saldo.xp}
          diamantes={m.saldo.diamantes}
          baus={totalBaus}
          streak={ofensivaEstado.ofensiva}
          chamaAcesa={ofensivaEstado.chamaAcesa}
          onStreakClick={() => setOfensivaOpen(true)}
        />

        {/* Desafio Diário — banner ilustrado com o Baú do Dia */}
        <motion.header
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mt-4 overflow-hidden rounded-k-lg border-2 border-k-line p-4 shadow-[0_4px_0_hsl(var(--k-line))] sm:p-5"
          style={{
            background:
              "radial-gradient(120% 110% at 88% 10%, hsl(var(--k-yellow-500) / 0.34), transparent 62%), hsl(var(--k-surface))",
          }}
        >
          <div className="flex items-center gap-4">
            <div className="min-w-0 flex-1">
              <p className="k-caption font-extrabold uppercase tracking-widest text-k-yellow-700">
                Desafio diário
              </p>
              <h1 className="k-h1 mt-0.5 text-k-ink">Missões</h1>
              <p className="k-body-sm mt-1.5 text-k-ink">
                {bauDoDiaPronto
                  ? `Concluíste ${META_DIARIA} missões diárias hoje!`
                  : `Conclui ${META_DIARIA} missões hoje para abrir o Baú do Dia.`}
              </p>

              <div className="mt-3 flex items-center gap-2">
                <ProgressBar
                  value={desafioPct}
                  tone="yellow"
                  label={`${diariasConcluidas} de ${META_DIARIA} missões diárias`}
                  className="flex-1"
                />
                <span className="k-num k-body-sm shrink-0 text-k-ink">
                  {diariasConcluidas}/{META_DIARIA}
                </span>
              </div>

              {bauDoDiaPronto && premiosDiarios && (
                <Button variant="gold" size="md" className="mt-3" onClick={irParaDiarias}>
                  <KwendiIcon name="estrela" className="h-5 w-5" aria-hidden />
                  Resgatar prémios
                </Button>
              )}
            </div>

            <div className="relative grid shrink-0 place-items-center" aria-hidden>
              {!reduce && (
                <motion.span
                  className="absolute h-24 w-24 rounded-k-pill sm:h-28 sm:w-28"
                  style={{
                    background:
                      "radial-gradient(circle, hsl(var(--k-yellow-500) / 0.6), transparent 70%)",
                  }}
                  animate={
                    bauDoDiaPronto
                      ? { scale: [1, 1.16, 1], opacity: [0.8, 1, 0.8] }
                      : { scale: [1, 1.06, 1], opacity: [0.45, 0.75, 0.45] }
                  }
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                />
              )}
              <motion.img
                src={bauDoDiaPronto ? bauComumAberto.url : bauComum.url}
                alt=""
                className="relative h-20 w-20 object-contain sm:h-24 sm:w-24"
                style={{ filter: "drop-shadow(0 6px 10px hsl(var(--k-yellow-700) / 0.45))" }}
                animate={
                  reduce
                    ? undefined
                    : bauDoDiaPronto
                      ? { scale: [1, 1.06, 1] }
                      : { y: [0, -3, 0] }
                }
                transition={
                  reduce ? undefined : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
                }
              />
            </div>
          </div>
        </motion.header>

        {/* Tabs 3D com micro-ícones ilustrados */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          {TABS.map(({ id, label, icone }) => {
            const active = aba === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setAba(id)}
                aria-pressed={active}
                className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-k-md border-2 px-3 k-body-sm font-extrabold uppercase tracking-wide transition-[transform,box-shadow,background-color,color] duration-kfast active:translate-y-1 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper motion-reduce:transition-none motion-reduce:active:translate-y-0 ${
                  active
                    ? id === "missoes"
                      ? "border-k-yellow-700 bg-k-yellow-500 text-k-yellow-800 shadow-[0_4px_0_hsl(var(--k-yellow-700))]"
                      : "border-k-red-700 bg-k-red-600 text-white shadow-[0_4px_0_hsl(var(--k-red-700))]"
                    : "border-k-line bg-k-surface text-k-ink-muted shadow-[0_4px_0_hsl(var(--k-line))] hover:bg-k-paper hover:text-k-ink"
                }`}
              >
                <KwendiIcon name={icone} className="h-6 w-6 shrink-0" />
                {label}
              </button>
            );
          })}
        </div>

        {/* Baús pendentes — pedestal com evento visual */}
        {totalBaus > 0 && (
          <motion.section
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            aria-label="Baús para abrir"
            className="relative mt-4 overflow-hidden rounded-k-lg border-2 border-k-yellow-500 px-4 py-5 text-center shadow-[0_5px_0_hsl(var(--k-yellow-700))]"
            style={{
              background:
                "radial-gradient(100% 130% at 50% 0%, hsl(var(--k-yellow-500) / 0.38), hsl(var(--k-yellow-50)) 72%)",
            }}
          >
            <div className="flex items-end justify-center gap-5 sm:gap-7">
              {BAUS_DISPONIVEIS.map(({ raridade, url, nome }, i) => {
                const qtd = m.saldo.baus[raridade];
                if (qtd <= 0) return null;
                return (
                  <motion.button
                    key={raridade}
                    type="button"
                    onClick={() => abrirBau(raridade)}
                    whileTap={reduce ? undefined : { scale: 0.94 }}
                    aria-label={`Abrir baú ${nome}, ${qtd} disponível${qtd === 1 ? "" : "eis"}`}
                    className="group flex min-h-12 flex-col items-center rounded-k-md focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-yellow-50"
                  >
                    <span className="relative grid h-20 w-20 place-items-center sm:h-24 sm:w-24">
                      {!reduce && (
                        <motion.span
                          aria-hidden
                          className="absolute inset-[-0.35rem] rounded-k-pill"
                          style={{
                            background:
                              "radial-gradient(circle, hsl(var(--k-yellow-500) / 0.65), transparent 70%)",
                          }}
                          animate={{ scale: [1, 1.18, 1], opacity: [0.55, 1, 0.55] }}
                          transition={{
                            duration: 1.8,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: i * 0.25,
                          }}
                        />
                      )}
                      <motion.img
                        src={url}
                        alt=""
                        className="relative h-16 w-16 object-contain sm:h-20 sm:w-20"
                        style={{ filter: "drop-shadow(0 5px 6px hsl(var(--k-scrim) / 0.28))" }}
                        animate={reduce ? undefined : { y: [0, -4, 0] }}
                        transition={
                          reduce
                            ? undefined
                            : {
                                duration: 2,
                                repeat: Infinity,
                                ease: "easeInOut",
                                delay: i * 0.25,
                              }
                        }
                      />
                      <span className="absolute -right-0.5 -top-0.5 grid h-6 min-w-6 place-items-center rounded-k-pill border-2 border-k-yellow-50 bg-k-ink px-1 k-caption font-extrabold text-k-paper">
                        {qtd}
                      </span>
                    </span>
                    <span
                      aria-hidden
                      className="-mt-1 h-2.5 w-16 rounded-k-pill bg-k-yellow-500/70 shadow-[0_2px_0_hsl(var(--k-yellow-700)/0.45)]"
                    />
                    <span className="mt-1.5 k-caption font-extrabold uppercase tracking-wide text-k-brown-700">
                      {nome}
                    </span>
                  </motion.button>
                );
              })}
            </div>
            <p className="k-h3 mt-2 text-k-ink">
              {totalBaus === 1
                ? "Tens 1 Baú pronto para desbloquear!"
                : `Tens ${totalBaus} Baús prontos para desbloquear!`}
            </p>
            <p className="k-caption mt-1 text-k-ink-muted">Toca no baú para o abrir.</p>
          </motion.section>
        )}

        {/* Conteúdo de abas */}
        <div className="mt-5">
          {aba === "missoes" ? (
            <>
              {/* Avó Suzana — provérbio do dia conforme o progresso */}
              <div className="mb-7">
                <FalaPersonagem
                  personagem="suzana"
                  tamanho="md"
                  fala={
                    <>
                      <span className="block font-extrabold text-k-ink">«{proverbio.umbundu}»</span>
                      <span className="mt-0.5 block k-caption text-k-ink-muted">
                        {proverbio.traducao}
                      </span>
                    </>
                  }
                />
                <p className="mt-1.5 px-1 k-caption text-k-ink-subtle">
                  Fonte: {FONTE_PROVERBIOS}
                </p>
              </div>

              <Secao
                id="diarias"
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
            <div className="space-y-5">
              <div className="px-1">
                <h2 className="k-h2 text-k-ink">Sala de Troféus</h2>
                <p className="k-body-sm mt-1 text-k-ink-muted">
                  Cada feito celebra a tua jornada pela cultura e língua de Angola.
                </p>
              </div>

              {/* Placar do Colecionador — álbum de conquistas */}
              <div
                className="relative overflow-hidden rounded-k-lg border-2 border-k-yellow-500 p-4 shadow-[0_5px_0_hsl(var(--k-yellow-700))]"
                style={{
                  background:
                    "radial-gradient(110% 130% at 100% 0%, hsl(var(--k-yellow-500) / 0.35), hsl(var(--k-surface)) 68%)",
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    aria-hidden
                    className="grid h-16 w-16 shrink-0 place-items-center rounded-k-pill border-2 border-k-yellow-500 bg-k-yellow-50 shadow-[0_3px_0_hsl(var(--k-yellow-700))]"
                  >
                    <img src={trofeu} alt="" className="h-11 w-11 object-contain" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="k-caption font-extrabold uppercase tracking-widest text-k-yellow-700">
                      Placar do colecionador
                    </p>
                    <p className="k-h3 mt-0.5 text-k-ink">
                      <span className="k-num">{conquistasDesbloqueadas} / {totalConquistas}</span>{" "}
                      troféus
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <ProgressBar
                        value={pctAlbum}
                        tone="yellow"
                        label={`${conquistasDesbloqueadas} de ${totalConquistas} conquistas desbloqueadas`}
                        className="flex-1"
                      />
                      <span className="k-num k-caption shrink-0 text-k-ink">{pctAlbum}%</span>
                    </div>
                  </div>
                </div>
                {conquistasPorResgatar > 0 && (
                  <p className="mt-3 inline-flex items-center gap-1.5 rounded-k-pill border-2 border-k-yellow-700 bg-k-yellow-500 px-2.5 py-1 k-caption font-extrabold uppercase tracking-wide text-k-yellow-800">
                    <KwendiIcon name="estrela" className="h-4 w-4" aria-hidden />
                    {conquistasPorResgatar === 1
                      ? "1 conquista pronta a resgatar"
                      : `${conquistasPorResgatar} conquistas prontas a resgatar`}
                  </p>
                )}
              </div>

              {/* Avó Suzana — balão de fala lúdico */}
              <FalaPersonagem
                personagem="suzana"
                blinkDelay={1.9}
                fala={'"Cada badge é uma história. Coleciona, Kwendi!"'}
              />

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
                    <div className="grid grid-cols-3 gap-x-2 gap-y-6">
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
        titulo={recompensa?.titulo ?? "Recompensa!"}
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
