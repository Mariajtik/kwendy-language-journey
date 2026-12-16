/**
 * HistoriasScreen.tsx — Biblioteca de histórias / contos angolanos.
 * Lista cards de cada história. Clique abre o detalhe.
 */
import { motion, useReducedMotion } from "framer-motion";
import { Lock, Clock, MapPin, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import BottomNav from "@/components/BottomNav";
import DiamanteNegro from "@/components/icons/DiamanteNegro";
import { HISTORIAS } from "@/data/historias";
import { ITENS_LOJA, type ItemId } from "@/data/loja";
import { useInventario } from "@/hooks/useInventario";

const PRECO_POR_HISTORIA: Record<string, ItemId> = {
  kianda: "desbloqueio-kianda",
  sumbi: "desbloqueio-sumbi",
};

const HistoriasScreen = () => {
  const nav = useNavigate();
  const reduce = useReducedMotion() ?? false;
  const { temDesbloqueio } = useInventario();
  return (
    <motion.div
      className="app-shell app-shell--wide k-paper-grain relative"
      style={{ minHeight: "100dvh" }}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      <div className="mx-auto w-full max-w-3xl px-4 pb-32 pt-6 sm:px-5">
        <h1 className="k-h1 text-k-ink">Histórias</h1>
        <p className="k-body-sm mb-6 mt-1 text-k-ink-muted">
          Contos e lendas tradicionais para praticar Umbundu.
        </p>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {HISTORIAS.map((h, i) => {
            const itemId = PRECO_POR_HISTORIA[h.id];
            const itemLoja = itemId ? ITENS_LOJA.find((x) => x.id === itemId) : undefined;
            const comprada = itemId ? temDesbloqueio(itemId) : false;
            const acessivel = h.desbloqueada || comprada;
            return (
            <motion.button
              key={h.id}
              type="button"
              onClick={() => {
                if (acessivel) nav(`/historias/${h.id}`);
                else nav("/loja");
              }}
              initial={reduce ? false : { opacity: 0, y: 24, rotate: i % 2 === 0 ? -1.5 : 1.5 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={
                reduce
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 240, damping: 20, delay: i * 0.07 }
              }
              whileHover={
                reduce
                  ? undefined
                  : { y: -3, boxShadow: `0 8px 0 hsl(${h.corEscura})` }
              }
              whileTap={
                reduce
                  ? undefined
                  : { y: 3, scale: 0.985, boxShadow: `0 1px 0 hsl(${h.corEscura})` }
              }
              className="group relative overflow-hidden rounded-k-lg text-left focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper disabled:opacity-70"
              style={{
                background: `linear-gradient(135deg, hsl(${h.cor}) 0%, hsl(${h.corEscura}) 100%)`,
                boxShadow: `0 5px 0 hsl(${h.corEscura})`,
              }}
            >
              {h.imagem ? (
                <div className="h-40 w-full overflow-hidden">
                  <img
                    src={h.imagem}
                    alt={h.titulo}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
                    style={{ filter: acessivel ? "none" : "grayscale(0.8)" }}
                  />
                </div>
              ) : (
                <div className="flex h-40 w-full items-center justify-center bg-k-scrim/20">
                  <Lock className="h-10 w-10 text-k-surface/70" aria-hidden />
                </div>
              )}

              <div className="p-4 text-k-surface">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <h2 className="k-h3 leading-tight text-k-surface">{h.titulo}</h2>
                    <p className="k-caption mt-1 text-k-surface/85">{h.subtitulo}</p>
                  </div>
                  {!acessivel && itemLoja ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-k-pill bg-k-scrim/45 px-2.5 py-1 k-caption text-k-surface">
                      <DiamanteNegro className="h-4 w-4" />
                      {itemLoja.preco.toLocaleString()}
                    </span>
                  ) : !acessivel ? (
                    <Lock className="h-5 w-5 shrink-0 text-k-surface/80" aria-hidden />
                  ) : null}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 k-caption text-k-surface/90">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4" aria-hidden /> {h.regiao}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-4 w-4" aria-hidden /> {h.duracaoMin} min
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="h-4 w-4" aria-hidden /> {h.nivel}
                  </span>
                </div>
              </div>
            </motion.button>
            );
          })}
        </div>
      </div>
      <BottomNav active="book" />
    </motion.div>
  );
};

export default HistoriasScreen;
