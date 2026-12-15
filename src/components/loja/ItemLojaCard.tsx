/**
 * ItemLojaCard — card com imagem/emoji, nome, descrição,
 * preço em diamantes e CTA de compra.
 */
import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import DiamanteNegro from "@/components/icons/DiamanteNegro";
import type { ItemLoja } from "@/data/loja";

interface Props {
  item: ItemLoja;
  desbloqueado?: boolean;
  onComprar: () => void;
}

const ItemLojaCard = ({ item, desbloqueado, onComprar }: Props) => {
  const reduce = useReducedMotion() ?? false;
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col rounded-k-lg border border-k-line bg-k-surface p-3 shadow-k-rest sm:p-4"
    >
      <div
        className="mb-3 flex h-24 w-full items-center justify-center overflow-hidden rounded-k-md"
        style={{ background: `hsl(${item.cor} / 0.14)` }}
      >
        {item.imagem ? (
          <img src={item.imagem} alt={item.nome} className="h-20 w-20 object-contain" />
        ) : (
          <span className="text-5xl" aria-hidden>{item.emoji}</span>
        )}
      </div>

      <h3 className="k-body-sm leading-tight text-k-ink">{item.nome}</h3>
      <p className="k-caption mt-1 flex-1 leading-snug text-k-ink-muted">
        {item.descricao}
      </p>

      <button
        type="button"
        onClick={onComprar}
        disabled={desbloqueado}
        className={`mt-3 inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-k-md px-2 k-body-sm uppercase tracking-wide transition-[transform,box-shadow,background-color] duration-kfast focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 ${
          desbloqueado
            ? "cursor-default bg-k-sunken text-k-ink-muted"
            : "bg-k-green-500 text-k-green-800 shadow-[0_3px_0_hsl(var(--k-green-700))] hover:brightness-[0.97] active:translate-y-1 active:shadow-none motion-reduce:active:translate-y-0"
        }`}
      >
        {desbloqueado ? (
          <>
            <Check className="h-4 w-4" aria-hidden /> Já tens
          </>
        ) : (
          <>
            <DiamanteNegro className="h-4 w-4" aria-hidden />
            <span className="k-num">{item.preco.toLocaleString()}</span>
          </>
        )}
      </button>
    </motion.div>
  );
};

export default ItemLojaCard;
