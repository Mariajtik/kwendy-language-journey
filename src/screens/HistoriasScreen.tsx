/**
 * HistoriasScreen.tsx — Biblioteca de histórias / contos angolanos.
 * Lista cards de cada história. Clique abre o detalhe.
 */
import { motion, useReducedMotion } from "framer-motion";
import { Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import BottomNav from "@/components/BottomNav";
import KwendiIcon from "@/components/icons/KwendiIcon";
import DiamanteNegro from "@/components/icons/DiamanteNegro";
import FalaPersonagem from "@/components/personagens/FalaPersonagem";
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
        <p className="k-body-sm mb-5 mt-1 text-k-ink-muted">
          Contos e lendas tradicionais para praticar Umbundu.
        </p>

        {/* Kiame — anfitriã do cantinho das histórias */}
        <div className="mb-6">
          <FalaPersonagem
            personagem="kiame"
            corRotulo="text-k-yellow-700"
            tamanho="md"
            fala={
              <>
                <span className="block font-extrabold text-k-ink">
                  Hoje contamos a lenda do Jacaré Bangão.
                </span>
                <span className="mt-0.5 block k-caption text-k-ink-muted">
                  Wakolapo? Senta, que eu conto uma história.
                </span>
              </>
            }
          />
        </div>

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
              whileHover={reduce ? undefined : { y: -3 }}
              whileTap={reduce ? undefined : { y: 2, scale: 0.985 }}
              className="group relative overflow-hidden rounded-k-lg border-2 border-k-line bg-k-surface text-left shadow-[0_4px_0_hsl(var(--k-line))] transition-shadow duration-kfast hover:shadow-k-raised focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper disabled:opacity-70 motion-reduce:transition-none"
            >
              {h.imagem ? (
                <div className="relative h-40 w-full overflow-hidden border-b-2 border-k-line bg-k-sunken">
                  <img
                    src={h.imagem}
                    alt={h.titulo}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
                    style={{ filter: acessivel ? "none" : "grayscale(0.8)" }}
                  />
                  <span
                    aria-hidden
                    className="absolute left-3 top-3 h-3 w-3 rounded-k-pill border-2 border-k-surface"
                    style={{ background: `hsl(${h.cor})` }}
                  />
                </div>
              ) : (
                <div className="flex h-40 w-full items-center justify-center border-b-2 border-k-line bg-k-sunken">
                  <Lock className="h-10 w-10 text-k-ink-subtle" aria-hidden />
                </div>
              )}

              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <h2 className="k-h3 leading-tight text-k-ink">{h.titulo}</h2>
                    <p className="k-caption mt-1 text-k-ink-muted">{h.subtitulo}</p>
                  </div>
                  {!acessivel && itemLoja ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-k-pill border border-k-yellow-500 bg-k-yellow-50 px-2.5 py-1 k-caption font-bold text-k-yellow-800">
                      <DiamanteNegro className="h-4 w-4" />
                      {itemLoja.preco.toLocaleString()}
                    </span>
                  ) : !acessivel ? (
                    <Lock className="h-5 w-5 shrink-0 text-k-ink-subtle" aria-hidden />
                  ) : null}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 k-caption text-k-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <KwendiIcon name="mapa" className="h-4 w-4" /> {h.regiao}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <KwendiIcon name="relogio" className="h-4 w-4" /> {h.duracaoMin} min
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <KwendiIcon name="estrela" className="h-4 w-4" /> {h.nivel}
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
