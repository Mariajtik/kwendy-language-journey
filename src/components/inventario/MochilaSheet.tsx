/**
 * MochilaSheet — bottom sheet com o inventário do jogador.
 * Power-ups ativos, desbloqueios e atalho para a Loja.
 * Usa tokens, ícones reais dos itens e o mesmo estilo de jogo da Loja.
 */
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Backpack, Heart, ShoppingBag, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/kwendi/Button";
import ItemLojaIcone from "@/components/loja/ItemLojaIcone";
import { useInventario } from "@/hooks/useInventario";
import { useSaldo } from "@/hooks/useSaldo";
import { corIcone } from "@/lib/lojaCor";
import { ITENS_LOJA, getItem, type ItemId } from "@/data/loja";

interface Props {
  aberto: boolean;
  onFechar: () => void;
}

// vida-extra é tratada à parte (pool global em useSaldo.vidasExtra)
const POWERUP_IDS: ItemId[] = ["manter-chama", "dobrador-xp", "dica-extra"];

/** Formata minutos em "Xd Yh", "Yh Zm" ou "Zm". */
function formatExp(min: number | null): string | null {
  if (min === null) return null;
  if (min <= 0) return "Expirado";
  if (min < 60) return `Expira em ${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h < 24) return `Expira em ${h}h ${m}m`;
  const d = Math.floor(h / 24);
  const rh = h % 24;
  return `Expira em ${d}d ${rh}h`;
}

const MochilaSheet = ({ aberto, onFechar }: Props) => {
  const nav = useNavigate();
  const reduce = useReducedMotion() ?? false;
  const { inventario, tempoRestante } = useInventario();
  const { saldo } = useSaldo();

  const linhas = POWERUP_IDS.map((id) => {
    const item = getItem(id);
    const p = inventario.powerUps.find((x) => x.itemId === id);
    return { item, qtd: p?.quantidade ?? 0, restante: tempoRestante(id) };
  }).filter((l) => l.item && l.qtd > 0);

  const desbloqueios = inventario.desbloqueios
    .map((id) => ITENS_LOJA.find((i) => i.id === id))
    .filter(Boolean);

  const vazio =
    linhas.length === 0 && desbloqueios.length === 0 && saldo.vidasExtra === 0;

  return (
    <AnimatePresence>
      {aberto && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.18 }}
          onClick={onFechar}
          className="fixed inset-0 z-50 flex items-end justify-center bg-k-scrim/60 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="mochila-titulo"
            initial={reduce ? false : { y: 80 }}
            animate={{ y: 0 }}
            exit={reduce ? { opacity: 0 } : { y: 100 }}
            transition={
              reduce ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 28 }
            }
            onClick={(e) => e.stopPropagation()}
            className="max-h-[80dvh] w-full max-w-md overflow-y-auto rounded-t-k-lg border-2 border-k-line bg-k-surface p-5 shadow-k-overlay sm:rounded-k-lg"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2
                id="mochila-titulo"
                className="flex items-center gap-2 k-h2 text-k-ink"
              >
                <Backpack className="h-6 w-6 text-k-green-700" aria-hidden />
                Mochila
              </h2>
              <button
                type="button"
                onClick={onFechar}
                aria-label="Fechar"
                className="grid h-12 w-12 place-items-center rounded-k-md border-2 border-k-line bg-k-surface text-k-ink shadow-[0_3px_0_hsl(var(--k-line))] transition-[transform,box-shadow,background-color] duration-kfast hover:bg-k-paper active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-surface motion-reduce:active:translate-y-0"
              >
                <X className="h-5 w-5" strokeWidth={2.5} aria-hidden />
              </button>
            </div>

            {vazio ? (
              <div className="py-8 text-center">
                <div className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-k-pill border-2 border-k-line bg-k-sunken text-k-green-700">
                  <Backpack className="h-8 w-8" aria-hidden />
                </div>
                <p className="k-body-sm mb-4 text-k-ink-muted">
                  A tua mochila está vazia. Visita a loja!
                </p>
              </div>
            ) : (
              <>
                <p className="mb-2 k-overline text-k-ink-subtle">POR USAR</p>
                <div className="mb-4 space-y-2">
                  {saldo.vidasExtra > 0 && (
                    <div className="flex items-center gap-3 rounded-k-md border-2 border-k-line bg-k-surface p-3">
                      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-k-md bg-k-red-50 text-k-red-700">
                        <Heart className="h-6 w-6" strokeWidth={2.5} aria-hidden />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="k-body-sm font-extrabold leading-tight text-k-ink">
                          Vidas extra
                        </p>
                        <p className="k-caption text-k-ink-muted">
                          consumidas antes das tuas vidas normais
                        </p>
                      </div>
                      <span className="rounded-k-sm bg-k-red-50 px-2 py-1 k-num text-sm font-extrabold text-k-red-700">
                        ×{saldo.vidasExtra}
                      </span>
                    </div>
                  )}
                  {linhas.map(({ item, qtd, restante }) => (
                    <div
                      key={item!.id}
                      className="flex items-center gap-3 rounded-k-md border-2 border-k-line bg-k-surface p-3"
                    >
                      <div
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-k-md"
                        style={{ background: `hsl(${item!.cor} / 0.16)` }}
                      >
                        <ItemLojaIcone item={item!} tamanho="sm" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="k-body-sm font-extrabold leading-tight text-k-ink">
                          {item!.nome}
                        </p>
                        <p className="k-caption text-k-ink-muted">
                          {restante !== null && restante > 0
                            ? `ativo · ${formatExp(restante)?.replace("Expira em ", "")}`
                            : restante === 0
                              ? "expirado"
                              : "pronto a usar"}
                        </p>
                      </div>
                      <span
                        className="rounded-k-sm px-2 py-1 k-num text-sm font-extrabold"
                        style={{
                          background: `hsl(${item!.cor} / 0.16)`,
                          color: corIcone(item!.cor),
                        }}
                      >
                        ×{qtd}
                      </span>
                    </div>
                  ))}
                </div>

                {desbloqueios.length > 0 && (
                  <>
                    <p className="mb-2 k-overline text-k-ink-subtle">COLEÇÃO</p>
                    <div className="mb-4 space-y-2">
                      {desbloqueios.map((d) => (
                        <div
                          key={d!.id}
                          className="flex items-center gap-3 rounded-k-md border-2 border-k-line bg-k-surface p-3"
                        >
                          <div
                            className="grid h-11 w-11 shrink-0 place-items-center rounded-k-md"
                            style={{ background: `hsl(${d!.cor} / 0.16)` }}
                          >
                            <ItemLojaIcone item={d!} tamanho="sm" />
                          </div>
                          <p className="k-body-sm flex-1 font-extrabold leading-tight text-k-ink">
                            {d!.nome}
                          </p>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}

            <Button
              block
              onClick={() => {
                onFechar();
                nav("/loja");
              }}
            >
              <ShoppingBag className="h-4 w-4" aria-hidden /> Abrir loja
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MochilaSheet;
