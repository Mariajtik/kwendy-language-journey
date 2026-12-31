/**
 * LojaScreen — Loja Kwendi.
 * 4 secções: Power-ups, Baús, Cultura e Premium. Compras via useLoja.
 * Visual de jogo com as regras do DESIGN.md: cartões neutros, um só acento
 * preenchido por ecrã (o Destaque do dia, amarelo de recompensa), cor do
 * item só no azulejo do ícone e na tab ativa, alvos ≥ 48 dp e foco visível.
 * A banca é dos vendedores Keke & Han (recorte + piscar), em superfície plana.
 * A secção VIP é um cartão único do clube Kwendi VIP (lista de acesso antecipado).
 * A degustação gratuita vive nas Definições, fora da loja.
 */
import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Backpack } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import DiamanteNegro from "@/components/icons/DiamanteNegro";
import kekehanCutout from "@/assets/characters/kekehan-cutout.png";
import kekehanBlink from "@/assets/characters/kekehan-cutout-blink.png";
import { ARTES_EXTRA } from "@/components/licao/personagens";
import { useOfensiva } from "@/hooks/useOfensiva";
import KwendiIcon, { type KwendiIconName } from "@/components/icons/KwendiIcon";
import ItemLojaCard from "@/components/loja/ItemLojaCard";
import SeloPosse from "@/components/loja/SeloPosse";
import ItemLojaIcone from "@/components/loja/ItemLojaIcone";
import ConfirmarCompraModal from "@/components/loja/ConfirmarCompraModal";
import CompraSucessoModal from "@/components/loja/CompraSucessoModal";
import SaldoInsuficienteModal from "@/components/loja/SaldoInsuficienteModal";
import PremiumPackCard from "@/components/loja/PremiumPackCard";
import PremiumInteresseModal from "@/components/loja/PremiumInteresseModal";
import MochilaSheet from "@/components/inventario/MochilaSheet";
import { CATEGORIAS, ITENS_LOJA, type CategoriaLoja, type ItemId, type ItemLoja } from "@/data/loja";
import { usePremium } from "@/contexts/PremiumContext";
import { useAcessibilidade } from "@/contexts/AcessibilidadeContext";
import { useLoja } from "@/hooks/useLoja";
import type { Inventario } from "@/hooks/useInventario";
import type { Raridade, Saldo } from "@/hooks/useSaldo";
import { usarTextoClaro } from "@/lib/lojaCor";
import { toast } from "sonner";

/* Slot opcional: a arte da banca entra quando existir; senão fica o recorte. */
const bancaKekeHan = ARTES_EXTRA["kekehan-banca"];
const arteKekeHan = bancaKekeHan.cutout ?? kekehanCutout;
const arteKekeHanBlink = bancaKekeHan.cutout ? bancaKekeHan.cutoutBlink : kekehanBlink;

const BTN_3D =
  "grid h-12 w-12 shrink-0 place-items-center rounded-k-md border-2 border-k-line bg-k-surface shadow-[0_3px_0_hsl(var(--k-line))] transition-[transform,box-shadow,background-color] duration-kfast hover:bg-k-paper active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper motion-reduce:transition-none motion-reduce:active:translate-y-0";

const ICONE_TAB: Record<CategoriaLoja, KwendiIconName> = {
  powerup: "raioxp",
  bau: "bau",
  cultura: "tambor",
  premium: "perfilComCoroa",
};

/** Uma linha por secção: para que serve esta categoria (apoio à aprendizagem). */
const AJUDA_SECCAO: Record<CategoriaLoja, string> = {
  powerup: "Ajudas para manteres a tua rotina de prática.",
  bau: "Recompensas para abrir quando quiseres.",
  cultura: "Histórias e músicas para conhecer melhor Angola.",
  premium: "Clube Kwendi VIP: entra na lista de acesso antecipado.",
};

/** O item em destaque vive só no cartão do topo, não se repete na grelha. */
const DESTAQUE_ID: ItemId = "manter-chama";

const MICRO_BADGE: Partial<Record<ItemId, string>> = {
  "manter-chama": "Essencial",
  "dica-extra": "Mais Popular",
};

const PREMIUM_KEY = "kwendi.premium.interessados";
const PREMIUM_EU_KEY = "kwendi.premium.eu";
/** Sem contagem de servidor: a lista conta só os interessados deste dispositivo. */
const VIP_BASE = 0;

function lerNumero(chave: string): number {
  try {
    return Number(window.localStorage.getItem(chave) ?? "0") || 0;
  } catch {
    return 0;
  }
}

function lerFlag(chave: string): boolean {
  try {
    return window.localStorage.getItem(chave) === "1";
  } catch {
    return false;
  }
}

function gravar(chave: string, valor: string) {
  try {
    window.localStorage.setItem(chave, valor);
  } catch {
    /* sem armazenamento: a lista fica só nesta sessão */
  }
}

function remover(chave: string) {
  try {
    window.localStorage.removeItem(chave);
  } catch {
    /* ignorar */
  }
}

const BAUS_POR_ID: Partial<Record<ItemId, Raridade>> = {
  "bau-comum": "comum",
  "bau-raro": "raro",
  "bau-lendario": "lendario",
};

/** Quantidade na mochila para itens repetíveis. Cultura usa `desbloqueado`. */
function quantidadePossuida(item: ItemLoja, inventario: Inventario, saldo: Saldo): number {
  if (item.id === "vida-extra") return saldo.vidasExtra;
  if (item.categoria === "bau") {
    const raridade = BAUS_POR_ID[item.id];
    return raridade ? saldo.baus[raridade] : 0;
  }
  if (item.categoria === "powerup") {
    return inventario.powerUps.find((p) => p.itemId === item.id)?.quantidade ?? 0;
  }
  return 0;
}

const LojaScreen = () => {
  const nav = useNavigate();
  const { t } = useTranslation();
  const reduce = useReducedMotion() ?? false;
  const { comprar, saldo, inventario } = useLoja();
  const { estado: ofensiva } = useOfensiva();
  const { ativo: premium } = usePremium();
  const { temaEscuro } = useAcessibilidade();
  const [tab, setTab] = useState<CategoriaLoja>("powerup");
  const [confirmar, setConfirmar] = useState<ItemLoja | null>(null);
  const [sucesso, setSucesso] = useState<ItemLoja | null>(null);
  const [faltam, setFaltam] = useState<number | null>(null);
  const [mochilaAberta, setMochilaAberta] = useState(false);
  const [vipModalAberto, setVipModalAberto] = useState(false);
  const [jaInteressado, setJaInteressado] = useState<boolean>(() => lerFlag(PREMIUM_EU_KEY));
  const [totalVip, setTotalVip] = useState<number>(() => VIP_BASE + lerNumero(PREMIUM_KEY));
  const totalMochila =
    inventario.powerUps.reduce((s, p) => s + p.quantidade, 0) +
    inventario.desbloqueios.length +
    saldo.vidasExtra;

  const itensPorCategoria = useMemo(() => {
    const map = new Map<CategoriaLoja, ItemLoja[]>();
    for (const c of CATEGORIAS) map.set(c.id, []);
    for (const it of ITENS_LOJA) {
      if (it.id === DESTAQUE_ID) continue;
      map.get(it.categoria)?.push(it);
    }
    return map;
  }, []);

  const irParaCategoria = (id: CategoriaLoja) => {
    setTab(id);
    const el = document.getElementById(`sec-${id}`);
    if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  const togglePremiumInteresse = () => {
    const atual = lerNumero(PREMIUM_KEY);
    if (jaInteressado) {
      gravar(PREMIUM_KEY, String(Math.max(0, atual - 1)));
      remover(PREMIUM_EU_KEY);
      setJaInteressado(false);
      setTotalVip(VIP_BASE + Math.max(0, atual - 1));
      toast("Interesse retirado", {
        description: "Já não estás na lista VIP.",
      });
    } else {
      const pos = atual + 1;
      gravar(PREMIUM_KEY, String(pos));
      gravar(PREMIUM_EU_KEY, "1");
      setJaInteressado(true);
      setTotalVip(VIP_BASE + pos);
      setVipModalAberto(true);
    }
  };

  const saudacaoVendedor =
    ofensiva.chamaAcesa || ofensiva.ofensivaHoje
      ? "Precisas de uma chama congelada hoje?"
      : "Kalunga! Temos power-ups, baús e histórias para ti.";
  const destaqueDoDia = ITENS_LOJA.find((i) => i.id === DESTAQUE_ID);

  // Scroll spy: a secção ativa é a última que já passou o topo da área de leitura.
  // Não usa só o IntersectionObserver porque a secção Premium é mais alta do que
  // o ecrã e ficava presa na tab anterior.
  useEffect(() => {
    let raf = 0;
    const atualizar = () => {
      raf = 0;
      const limite = window.innerHeight * 0.28;
      let ativa: CategoriaLoja | null = null;
      for (const c of CATEGORIAS) {
        const el = document.getElementById(`sec-${c.id}`);
        if (el && el.getBoundingClientRect().top <= limite) ativa = c.id;
      }
      if (ativa) setTab(ativa);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(atualizar);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    atualizar();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const handleComprar = async () => {
    if (!confirmar) return;
    const item = confirmar;
    try {
      const r = await comprar(item);
      if (r.ok) {
        setConfirmar(null);
        setSucesso(item);
      } else if ("motivo" in r && r.motivo === "saldo-insuficiente") {
        setConfirmar(null);
        setFaltam(item.preco - saldo.diamantes);
      } else if ("motivo" in r && r.motivo === "erro") {
        toast.error("Não foi possível concluir a compra. Tenta novamente.");
      }
    } catch {
      toast.error("Não foi possível concluir a compra. Tenta novamente.");
    }
  };

  return (
    <motion.div
      className={`${temaEscuro ? "k-night-page " : ""}app-shell app-shell--wide relative`}
      style={{
        minHeight: "100dvh",
        background: temaEscuro
          ? "linear-gradient(180deg, hsl(var(--k-night-bg)) 0%, hsl(var(--k-night-bg-bottom)) 100%)"
          : "radial-gradient(120% 55% at 50% -10%, hsl(var(--k-yellow-500) / 0.22), transparent 65%), hsl(var(--k-paper))",
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      {/* Header */}
      <div className="sticky top-0 z-20 border-b-2 border-k-line bg-k-paper/95 backdrop-blur">
        <div className="mx-auto w-full max-w-3xl px-4 pb-3 pt-4 sm:px-5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => nav(-1)}
              className={`${BTN_3D} text-k-ink`}
              aria-label={t("loja.voltar", "Voltar")}
            >
              <ArrowLeft className="h-5 w-5" aria-hidden />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="k-h2 leading-tight text-k-ink">{t("loja.titulo", "Loja Kwendi")}</h1>
              <p className="k-caption leading-snug text-k-ink-muted">
                {t("loja.subtitulo", "Power-ups, baús e cultura")}
              </p>
            </div>
            <motion.button
              type="button"
              onClick={() => setMochilaAberta(true)}
              whileTap={reduce ? undefined : { scale: 0.94 }}
              aria-label={t("loja.abrirMochila", "Abrir mochila")}
              className={`${BTN_3D} relative text-k-green-700`}
            >
              <Backpack className="h-5 w-5" aria-hidden />
              {totalMochila > 0 && (
                <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-k-pill border-2 border-k-paper bg-k-green-700 px-1 k-caption text-k-surface">
                  {totalMochila}
                </span>
              )}
            </motion.button>
            <div
              className="flex min-h-12 shrink-0 items-center gap-1.5 rounded-k-pill border-2 border-k-line bg-k-surface px-3 shadow-[0_3px_0_hsl(var(--k-line))]"
              aria-label={`${saldo.diamantes.toLocaleString()} diamantes`}
            >
              <DiamanteNegro className="h-4 w-4" aria-hidden />
              <span className="k-num text-sm font-extrabold text-k-ink">
                {saldo.diamantes.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Categorias — 4 segmentos iguais (48 dp+), ícone + palavra */}
          <nav className="mt-3 grid grid-cols-4 gap-1.5" aria-label="Categorias da loja">
            {CATEGORIAS.map((c) => {
              const ativo = tab === c.id;
              const claro = usarTextoClaro(c.cor);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => irParaCategoria(c.id)}
                  aria-pressed={ativo}
                  className={`flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-k-md border-2 px-1 py-1 k-caption font-extrabold leading-none transition-[transform,box-shadow,background-color,color] duration-kfast active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper motion-reduce:transition-none motion-reduce:active:translate-y-0 ${
                    ativo
                      ? ""
                      : "border-k-line bg-k-surface text-k-ink-muted hover:bg-k-paper hover:text-k-ink"
                  }`}
                  style={
                    ativo
                      ? {
                          background: `hsl(${c.cor})`,
                          borderColor: `hsl(${c.cor})`,
                          color: claro ? "hsl(var(--k-surface))" : "hsl(var(--k-ink))",
                          boxShadow: `0 3px 0 hsl(${c.cor} / 0.5)`,
                        }
                      : undefined
                  }
                >
                  <KwendiIcon name={ICONE_TAB[c.id]} className="h-5 w-5 shrink-0" />
                  <span className="max-w-full truncate">{c.nome}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="mx-auto w-full max-w-3xl px-4 pb-28 pt-5 sm:px-5">
        {/* Vendedores: Keke & Han — banca plana, sem relevo */}
        <div className="mb-4 flex items-end gap-2.5">
          <div className="relative h-24 w-24 shrink-0 select-none">
            <img
              src={arteKekeHan}
              alt=""
              className="h-full w-full object-contain object-bottom"
              draggable={false}
            />
            {!reduce && arteKekeHanBlink && (
              <motion.img
                src={arteKekeHanBlink}
                alt=""
                aria-hidden
                className="pointer-events-none absolute inset-0 h-full w-full object-contain object-bottom select-none"
                draggable={false}
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0, 1, 1, 0, 0] }}
                transition={{
                  duration: 3.6,
                  times: [0, 0.92, 0.94, 0.98, 1, 1],
                  repeat: Infinity,
                  delay: 0.6,
                  ease: "linear",
                }}
              />
            )}
          </div>
          <div className="relative mb-1 min-w-0 flex-1 rounded-k-lg border border-k-line bg-k-surface px-4 py-3">
            <span
              aria-hidden
              className="absolute -left-[7px] bottom-4 h-3.5 w-3.5 rotate-45 border-b border-l border-k-line bg-k-surface"
            />
            <p className="k-caption font-extrabold uppercase tracking-wide text-k-brown-700">
              Keke &amp; Han
            </p>
            <p className="mt-0.5 k-body-sm leading-snug text-k-ink">"{saudacaoVendedor}"</p>
          </div>
        </div>

        {/* Destaque do dia — o único acento preenchido do ecrã (amarelo = recompensa) */}
        {destaqueDoDia && (
          <div
            className="mb-6 rounded-k-lg border-2 border-k-yellow-700 bg-k-surface p-3"
            style={{
              boxShadow: "0 5px 0 hsl(var(--k-yellow-700) / 0.5)",
              background:
                "radial-gradient(120% 80% at 0% 0%, hsl(var(--k-yellow-500) / 0.2), transparent 60%), hsl(var(--k-surface))",
            }}
          >
            <div className="mb-3 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-k-pill border border-k-yellow-700 bg-k-yellow-500 px-2.5 py-1 k-caption font-extrabold uppercase tracking-wide text-k-yellow-800">
                <KwendiIcon name="estrela" className="h-4 w-4" />
                Destaque do dia
              </span>
              {MICRO_BADGE[destaqueDoDia.id] && (
                <span className="inline-flex items-center rounded-k-pill border border-k-line bg-k-surface px-2 py-1 k-caption font-extrabold uppercase tracking-wide text-k-ink-muted">
                  {MICRO_BADGE[destaqueDoDia.id]}
                </span>
              )}
              {ofensiva.chamasCongeladas > 0 && (
                <SeloPosse>Tens: {ofensiva.chamasCongeladas}</SeloPosse>
              )}
            </div>
            <div className="flex items-start gap-3">
              <div
                className="flex h-[5.5rem] w-[5.5rem] shrink-0 items-center justify-center overflow-hidden rounded-k-md border-2"
                style={{
                  background: `linear-gradient(135deg, hsl(${destaqueDoDia.cor} / 0.26), hsl(${destaqueDoDia.cor} / 0.08))`,
                  borderColor: `hsl(${destaqueDoDia.cor} / 0.35)`,
                }}
              >
                <ItemLojaIcone item={destaqueDoDia} tamanho="md" alt={destaqueDoDia.nome} />
              </div>
              <div className="min-w-0 flex-1 pt-0.5">
                <h3 className="k-body font-extrabold leading-tight text-k-ink">
                  {destaqueDoDia.nome}
                </h3>
                <p className="k-body-sm mt-1 leading-snug text-k-ink-muted">
                  {destaqueDoDia.descricao}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setConfirmar(destaqueDoDia)}
              aria-label={`Comprar ${destaqueDoDia.nome} por ${destaqueDoDia.preco} diamantes`}
              className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-k-md border-2 border-k-yellow-700 bg-k-yellow-500 px-4 text-base font-extrabold text-k-yellow-800 shadow-[0_4px_0_hsl(var(--k-yellow-700))] transition-[filter,transform,box-shadow] duration-kfast hover:brightness-[0.97] active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-surface motion-reduce:transition-none motion-reduce:active:translate-y-0"
            >
              <span>Comprar por</span>
              <DiamanteNegro className="h-5 w-5" aria-hidden />
              <span className="k-num">{destaqueDoDia.preco.toLocaleString()}</span>
            </button>
          </div>
        )}

        {/* Secções empilhadas */}
        <div className="space-y-8">
          {CATEGORIAS.map((c) => (
            <section
              key={c.id}
              id={`sec-${c.id}`}
              className="scroll-mt-40"
              aria-labelledby={`titulo-${c.id}`}
            >
              <div className="mb-3 flex items-center gap-2.5">
                <span
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-k-pill border-2 border-k-line bg-k-surface"
                  style={{ color: `hsl(${c.cor})` }}
                  aria-hidden
                >
                  <KwendiIcon name={ICONE_TAB[c.id]} className="h-6 w-6" />
                </span>
                <div className="min-w-0">
                  <h2 id={`titulo-${c.id}`} className="k-h3 text-k-ink">
                    {c.nome}
                  </h2>
                  <p className="k-caption text-k-ink-muted">{AJUDA_SECCAO[c.id]}</p>
                </div>
              </div>

              {c.id === "premium" ? (
                <PremiumPackCard
                  onInteresse={togglePremiumInteresse}
                  jaInteressado={jaInteressado}
                  totalInteressados={totalVip}
                />
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                  {(itensPorCategoria.get(c.id) ?? []).map((it, i) => (
                    <ItemLojaCard
                      key={it.id}
                      item={it}
                      indice={i}
                      desbloqueado={
                        it.categoria === "cultura" &&
                        (inventario.desbloqueios.includes(it.id) || premium)
                      }
                      quantidadePossuida={quantidadePossuida(it, inventario, saldo)}
                      microBadge={MICRO_BADGE[it.id]}
                      onComprar={() => setConfirmar(it)}
                    />
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      </div>

      <ConfirmarCompraModal
        item={confirmar}
        saldoAtual={saldo.diamantes}
        onCancelar={() => setConfirmar(null)}
        onConfirmar={handleComprar}
      />
      <CompraSucessoModal item={sucesso} onFechar={() => setSucesso(null)} />
      <SaldoInsuficienteModal
        aberto={faltam !== null}
        faltam={faltam ?? 0}
        onFechar={() => setFaltam(null)}
      />
      <PremiumInteresseModal
        aberto={vipModalAberto}
        total={totalVip}
        onFechar={() => setVipModalAberto(false)}
      />
      <MochilaSheet aberto={mochilaAberta} onFechar={() => setMochilaAberta(false)} />
    </motion.div>
  );
};

export default LojaScreen;
