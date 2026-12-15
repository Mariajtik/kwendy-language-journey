/**
 * LojaScreen — Loja Kwendi.
 * 3 tabs: Power-ups, Baús, Cultura. Compras via useLoja.
 */
import { useMemo, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowLeft, Backpack } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import DiamanteNegro from "@/components/icons/DiamanteNegro";
import ItemLojaCard from "@/components/loja/ItemLojaCard";
import ConfirmarCompraModal from "@/components/loja/ConfirmarCompraModal";
import CompraSucessoModal from "@/components/loja/CompraSucessoModal";
import SaldoInsuficienteModal from "@/components/loja/SaldoInsuficienteModal";
import MochilaSheet from "@/components/inventario/MochilaSheet";
import { CATEGORIAS, ITENS_LOJA, type CategoriaLoja, type ItemLoja } from "@/data/loja";
import { useLoja } from "@/hooks/useLoja";
import PremiumSwitchCard from "@/components/loja/PremiumSwitchCard";
import { toast } from "sonner";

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
      className="app-shell app-shell--wide k-paper-grain relative"
      style={{ minHeight: "100dvh" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      {/* Header */}
      <div className="sticky top-0 z-20 border-b border-k-line bg-k-paper/95 backdrop-blur">
        <div className="mx-auto w-full max-w-3xl px-4 pb-3 pt-4 sm:px-5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => nav(-1)}
              className="grid h-12 w-12 shrink-0 place-items-center rounded-k-md border border-k-line bg-k-surface text-k-ink transition-colors duration-kfast hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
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
              className="relative grid h-12 w-12 shrink-0 place-items-center rounded-k-md border border-k-line bg-k-surface text-k-green-700 transition-colors duration-kfast hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
            >
              <Backpack className="h-5 w-5" aria-hidden />
              {totalMochila > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-k-pill bg-k-green-700 px-1 k-caption text-k-surface">
                  {totalMochila}
                </span>
              )}
            </motion.button>
            <div className="flex min-h-12 shrink-0 items-center gap-1.5 rounded-k-pill border border-k-line bg-k-surface px-3">
              <DiamanteNegro className="h-4 w-4" aria-hidden />
              <span className="k-num text-sm text-k-ink">
                {saldo.diamantes.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {CATEGORIAS.map((c) => {
              const ativo = tab === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setTab(c.id)}
                  aria-pressed={ativo}
                  className={`inline-flex min-h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-k-pill border-2 px-3 k-caption transition-colors duration-kfast focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 ${
                    ativo
                      ? "border-k-ink bg-k-ink text-k-paper"
                      : "border-k-line bg-k-surface text-k-ink hover:bg-k-sunken"
                  }`}
                >
                  <span
                    aria-hidden
                    className="inline-block h-2.5 w-2.5 rounded-k-pill"
                    style={{ background: `hsl(${c.cor})` }}
                  />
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
            className="grid grid-cols-2 gap-3 sm:gap-4"
          >
            {tab === "premium" ? (
              <PremiumSwitchCard />
            ) : (
              itens.map((it) => (
                <ItemLojaCard
                  key={it.id}
                  item={it}
                  desbloqueado={
                    it.categoria === "cultura" && inventario.desbloqueios.includes(it.id)
                  }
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
