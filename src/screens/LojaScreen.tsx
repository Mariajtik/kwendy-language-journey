/**
 * LojaScreen — Loja Kwendi.
 * 3 tabs: Power-ups, Baús, Cultura. Compras via useLoja.
 * Visual de jogo: brilho quente no topo, header 3D, tabs com ícone e cor da
 * categoria, cartões com prato de ícone e botões 3D.
 */
import { useMemo, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowLeft, Backpack } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import DiamanteNegro from "@/components/icons/DiamanteNegro";
import KwendiIcon, { type KwendiIconName } from "@/components/icons/KwendiIcon";
import ItemLojaCard from "@/components/loja/ItemLojaCard";
import ConfirmarCompraModal from "@/components/loja/ConfirmarCompraModal";
import CompraSucessoModal from "@/components/loja/CompraSucessoModal";
import SaldoInsuficienteModal from "@/components/loja/SaldoInsuficienteModal";
import MochilaSheet from "@/components/inventario/MochilaSheet";
import { CATEGORIAS, ITENS_LOJA, type CategoriaLoja, type ItemLoja } from "@/data/loja";
import { premiumAtivoStatic } from "@/contexts/PremiumContext";
import { useLoja } from "@/hooks/useLoja";
import { usarTextoClaro } from "@/lib/lojaCor";
import PremiumSwitchCard from "@/components/loja/PremiumSwitchCard";
import { toast } from "sonner";

const BTN_3D =
  "grid h-12 w-12 shrink-0 place-items-center rounded-k-md border-2 border-k-line bg-k-surface shadow-[0_3px_0_hsl(var(--k-line))] transition-[transform,box-shadow,background-color] duration-kfast hover:bg-k-paper active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper motion-reduce:transition-none motion-reduce:active:translate-y-0";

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
  const [tab, setTab] = useState<CategoriaLoja>("powerup");
  const [confirmar, setConfirmar] = useState<ItemLoja | null>(null);
  const [sucesso, setSucesso] = useState<ItemLoja | null>(null);
  const [faltam, setFaltam] = useState<number | null>(null);
  const [mochilaAberta, setMochilaAberta] = useState(false);
  const totalMochila =
    inventario.powerUps.reduce((s, p) => s + p.quantidade, 0) +
    inventario.desbloqueios.length +
    saldo.vidasExtra;

  const itens = useMemo(() => ITENS_LOJA.filter((i) => i.categoria === tab), [tab]);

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
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {CATEGORIAS.map((c) => {
              const ativo = tab === c.id;
              const claro = usarTextoClaro(c.cor);
              const icone = ICONE_TAB[c.id];
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setTab(c.id)}
                  aria-pressed={ativo}
                  className={`inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-k-pill border-2 px-3 k-caption transition-[transform,box-shadow,background-color,color] duration-kfast active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper motion-reduce:transition-none motion-reduce:active:translate-y-0 ${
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
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4"
          >
            {tab === "premium" ? (
              <PremiumSwitchCard />
            ) : (
              itens.map((it, i) => (
                <ItemLojaCard
                  key={it.id}
                  item={it}
                  indice={i}
                  desbloqueado={
                    it.categoria === "cultura" &&
                    (inventario.desbloqueios.includes(it.id) || premiumAtivoStatic())
                  }
                  quantidadePossuida={quantidadePossuida(it, inventario, saldo)}
                  onComprar={() => setConfirmar(it)}
                />
              ))
            )}
          </motion.div>
        </AnimatePresence>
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
