/**
 * LojaScreen — Loja Kwendi.
 * 3 tabs: Power-ups, Baús, Cultura. Compras via useLoja.
 * Visual de jogo: brilho quente no topo, header 3D, tabs com ícone e cor da
 * categoria, cartões com prato de ícone e botões 3D.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Backpack } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import DiamanteNegro from "@/components/icons/DiamanteNegro";
import sobaMascote from "@/assets/missoes/soba-mascote.png.asset.json";
import { useOfensiva } from "@/hooks/useOfensiva";
import { botaoPorContraste } from "@/lib/lojaCor";
import KwendiIcon, { type KwendiIconName } from "@/components/icons/KwendiIcon";
import ItemLojaCard from "@/components/loja/ItemLojaCard";
import ItemLojaIcone from "@/components/loja/ItemLojaIcone";
import ConfirmarCompraModal from "@/components/loja/ConfirmarCompraModal";
import CompraSucessoModal from "@/components/loja/CompraSucessoModal";
import SaldoInsuficienteModal from "@/components/loja/SaldoInsuficienteModal";
import MochilaSheet from "@/components/inventario/MochilaSheet";
import { CATEGORIAS, ITENS_LOJA, type CategoriaLoja, type ItemLoja } from "@/data/loja";
import { premiumAtivoStatic } from "@/contexts/PremiumContext";
import { useLoja } from "@/hooks/useLoja";
import { usarTextoClaro } from "@/lib/lojaCor";
import { toast } from "sonner";

const BTN_3D =
  "grid h-12 w-12 shrink-0 place-items-center rounded-k-md border-2 border-k-line bg-k-surface shadow-[0_3px_0_hsl(var(--k-line))] transition-[transform,box-shadow,background-color] duration-kfast hover:bg-k-paper active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper motion-reduce:transition-none motion-reduce:active:translate-y-0";

const CATEGORIAS_LOJA = CATEGORIAS.filter((c) => c.id !== "premium");

const ICONE_TAB: Record<CategoriaLoja, KwendiIconName> = {
  powerup: "raioxp",
  bau: "bau",
  cultura: "tambor",
  premium: "perfilComCoroa",
};

function quantidadePossuida(item: ItemLoja, inventario: any, saldo: any): number {
  if (item.categoria === "cultura") {
    return inventario?.desbloqueios?.includes(item.id) || premiumAtivoStatic() ? 1 : 0;
  }
  if (item.id === "vida-extra") return saldo?.vidasExtra ?? 0;
  if (item.categoria === "bau") {
    if (item.id === "pacote-fragmentos") return 0;
    const map: Record<string, string> = {
      "bau-comum": "comum",
      "bau-raro": "raro",
      "bau-lendario": "lendario",
    };
    const rar = map[item.id];
    return rar ? (saldo?.baus?.[rar] ?? 0) : 0;
  }
  if (item.categoria === "powerup") {
    const p = inventario?.powerUps?.find((x: any) => x.itemId === item.id);
    return p?.quantidade ?? 0;
  }
  return 0;
}

const LojaScreen = () => {
  const nav = useNavigate();
  const { t } = useTranslation();
  const reduce = useReducedMotion() ?? false;
  const { comprar, saldo, inventario } = useLoja();
  const { estado: ofensiva } = useOfensiva();
  const [tab, setTab] = useState<CategoriaLoja>("powerup");
  const [confirmar, setConfirmar] = useState<ItemLoja | null>(null);
  const [sucesso, setSucesso] = useState<ItemLoja | null>(null);
  const [faltam, setFaltam] = useState<number | null>(null);
  const [mochilaAberta, setMochilaAberta] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Partial<Record<CategoriaLoja, HTMLButtonElement | null>>>({});
  const totalMochila =
    inventario.powerUps.reduce((s, p) => s + p.quantidade, 0) +
    inventario.desbloqueios.length +
    saldo.vidasExtra;

  const itensPorCategoria = useMemo(() => {
    const map = new Map<CategoriaLoja, ItemLoja[]>();
    for (const c of CATEGORIAS_LOJA) map.set(c.id, []);
    for (const it of ITENS_LOJA) map.get(it.categoria)?.push(it);
    return map;
  }, []);

  const irParaCategoria = (id: CategoriaLoja) => {
    setTab(id);
    const el = document.getElementById(`sec-${id}`);
    if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  const saudacaoVendedor =
    ofensiva.chamaAcesa || ofensiva.ofensivaHoje
      ? "Protege a tua ofensiva de hoje!"
      : "Kalunga! O que precisas para a tua jornada?";
  const destaqueDoDia = ITENS_LOJA.find((i) => i.id === "manter-chama");
  const MICRO_BADGE: Partial<Record<string, string>> = {
    "manter-chama": "Essencial",
    "dica-extra": "Mais Popular",
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visiveis = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visiveis[0]) {
          const id = visiveis[0].target.id.replace("sec-", "") as CategoriaLoja;
          setTab(id);
        }
      },
      { rootMargin: "-15% 0px -65% 0px", threshold: 0 },
    );
    for (const c of CATEGORIAS_LOJA) {
      const el = document.getElementById(`sec-${c.id}`);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const scroller = tabsRef.current;
    const btn = tabRefs.current[tab];
    if (!scroller || !btn) return;
    const r = btn.getBoundingClientRect();
    const sr = scroller.getBoundingClientRect();
    const left = scroller.scrollLeft + (r.left - sr.left) - (sr.width - r.width) / 2;
    scroller.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
  }, [tab, reduce]);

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
      className="app-shell app-shell--wide relative"
      style={{
        minHeight: "100dvh",
        background:
          "radial-gradient(120% 55% at 50% -10%, hsl(var(--k-yellow-500) / 0.26), transparent 65%), hsl(var(--k-paper))",
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      {/* Header */}
      <div className="sticky top-0 z-20 border-b-2 border-k-line bg-k-paper/90 backdrop-blur">
        <div className="mx-auto w-full max-w-3xl px-4 pb-3 pt-4 sm:px-5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => nav(-1)}
              className={`${BTN_3D} text-k-ink`}
              aria-label={t("comum.voltar", "Voltar")}
            >
              <ArrowLeft className="h-5 w-5" aria-hidden />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="k-h2 truncate text-k-ink">{t("loja.titulo", "Loja Kwendi")}</h1>
              <p className="k-caption text-k-ink-muted">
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
            <div className="flex min-h-12 shrink-0 items-center gap-1.5 rounded-k-pill border-2 border-k-line bg-k-surface px-3 shadow-[0_3px_0_hsl(var(--k-line))]">
              <DiamanteNegro className="h-4 w-4" aria-hidden />
              <span className="k-num text-sm font-extrabold text-k-ink">
                {saldo.diamantes.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Tabs — ícone real + cor da categoria; texto AA via helper */}
          <div ref={tabsRef} className="mt-3 flex gap-1.5 overflow-x-auto pb-1 scrollbar-none sm:gap-2">
            {CATEGORIAS_LOJA.map((c) => {
              const ativo = tab === c.id;
              const claro = usarTextoClaro(c.cor);
              const icone = ICONE_TAB[c.id];
              return (
                <button
                  key={c.id}
                  ref={(el) => {
                    tabRefs.current[c.id] = el;
                  }}
                  type="button"
                  onClick={() => irParaCategoria(c.id)}
                  aria-pressed={ativo}
                  className={`inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-k-pill border-2 px-2.5 k-caption sm:px-3  transition-[transform,box-shadow,background-color,color] duration-kfast active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper motion-reduce:transition-none motion-reduce:active:translate-y-0 ${
                    ativo
                      ? "font-extrabold"
                      : "border-k-line bg-k-surface font-extrabold text-k-ink-muted hover:bg-k-paper hover:text-k-ink"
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
                  <KwendiIcon name={icone} className="h-5 w-5 shrink-0" />
                  {c.nome}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="mx-auto w-full max-w-3xl px-4 pb-28 pt-5 sm:px-5">
        {/* Vendedor */}
        <div className="mb-4 flex items-end gap-2.5">
          <div className="relative z-10 h-14 w-14 shrink-0 overflow-hidden rounded-k-pill border-2 border-k-yellow-700 bg-k-yellow-50 shadow-[0_4px_0_hsl(var(--k-yellow-700)/0.45)]">
            <img src={sobaMascote.url} alt="" className="h-full w-full object-contain p-0.5" />
          </div>
          <div className="relative mb-1 flex-1 rounded-k-lg border-2 border-k-line bg-k-surface px-4 py-3 shadow-[0_4px_0_hsl(var(--k-line))]">
            <span
              aria-hidden
              className="absolute -left-[9px] bottom-4 h-4 w-4 rotate-45 border-b-2 border-l-2 border-k-line bg-k-surface"
            />
            <p className="k-caption font-extrabold uppercase tracking-wide text-k-brown-700">
              Soba
            </p>
            <p className="mt-0.5 k-body-sm leading-snug text-k-ink">"{saudacaoVendedor}"</p>
          </div>
        </div>

        {/* Destaque do dia */}
        {destaqueDoDia && (
          <button
            type="button"
            onClick={() => setConfirmar(destaqueDoDia)}
            className="mb-6 flex w-full flex-col gap-3 rounded-k-lg border-2 border-k-yellow-700 bg-k-surface p-3 text-left transition-[transform,box-shadow] duration-kfast hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            style={{
              boxShadow:
                "0 0 0 2px hsl(var(--k-yellow-500) / 0.35), 0 5px 0 hsl(var(--k-yellow-700) / 0.5)",
              background:
                "radial-gradient(120% 80% at 0% 0%, hsl(var(--k-yellow-500) / 0.18), transparent 60%), hsl(var(--k-surface))",
            }}
            aria-label={`Destaque do dia: ${destaqueDoDia.nome}`}
          >
            <span className="inline-flex w-fit items-center rounded-k-pill border border-k-yellow-700 bg-k-yellow-500 px-2.5 py-1 k-caption font-extrabold uppercase tracking-wide text-k-yellow-800">
              Destaque do dia
            </span>
            <div className="flex items-center gap-3">
              <div
                className="flex h-[4.25rem] w-[4.25rem] shrink-0 items-center justify-center overflow-hidden rounded-k-md border-2"
                style={{
                  background: `linear-gradient(135deg, hsl(${destaqueDoDia.cor} / 0.26), hsl(${destaqueDoDia.cor} / 0.08))`,
                  borderColor: `hsl(${destaqueDoDia.cor} / 0.35)`,
                }}
              >
                <ItemLojaIcone item={destaqueDoDia} tamanho="md" alt={destaqueDoDia.nome} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="k-body font-extrabold leading-tight text-k-ink">{destaqueDoDia.nome}</h3>
                <p className="k-caption mt-0.5 leading-snug text-k-ink-muted">{destaqueDoDia.descricao}</p>
              </div>
              <span
                className="inline-flex min-h-12 shrink-0 items-center gap-1.5 rounded-k-md px-3 text-base font-extrabold"
                style={botaoPorContraste(destaqueDoDia.cor)}
              >
                <DiamanteNegro className="h-4 w-4" aria-hidden />
                <span className="k-num">{destaqueDoDia.preco.toLocaleString()}</span>
              </span>
            </div>
          </button>
        )}

        {/* Secções empilhadas */}
        <div className="space-y-8">
          {CATEGORIAS_LOJA.map((c) => (
            <section
              key={c.id}
              id={`sec-${c.id}`}
              className="scroll-mt-40"
              aria-labelledby={`titulo-${c.id}`}
            >
              <div className="mb-3 flex items-center gap-2">
                <span
                  className="grid h-9 w-9 place-items-center rounded-k-pill border-2 border-k-line bg-k-surface"
                  style={{ color: `hsl(${c.cor})` }}
                  aria-hidden
                >
                  <KwendiIcon name={ICONE_TAB[c.id]} className="h-5 w-5" />
                </span>
                <h2 id={`titulo-${c.id}`} className="k-h3 text-k-ink">
                  {c.nome}
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                {(itensPorCategoria.get(c.id) ?? []).map((it, i) => (
                  <ItemLojaCard
                    key={it.id}
                    item={it}
                    indice={i}
                    desbloqueado={
                      it.categoria === "cultura" &&
                      (inventario.desbloqueios.includes(it.id) || premiumAtivoStatic())
                    }
                    quantidadePossuida={quantidadePossuida(it, inventario, saldo)}
                    microBadge={MICRO_BADGE[it.id]}
                    onComprar={() => setConfirmar(it)}
                  />
                ))}
              </div>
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
      <MochilaSheet aberto={mochilaAberta} onFechar={() => setMochilaAberta(false)} />
    </motion.div>
  );
};

export default LojaScreen;
