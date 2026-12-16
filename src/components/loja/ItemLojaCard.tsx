/**
 * ItemLojaCard — cartão 3D no estilo de jogo da Loja.
 * Ilustração ou ícone real num prato branco, nome, descrição, preço em
 * diamantes e CTA na cor do item com texto AA. Sem emoji.
 */
import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import DiamanteNegro from "@/components/icons/DiamanteNegro";
import ItemLojaIcone from "@/components/loja/ItemLojaIcone";
import { botaoPorContraste } from "@/lib/lojaCor";
import type { ItemLoja } from "@/data/loja";

interface Props {
  item: ItemLoja;
  desbloqueado?: boolean;
  onComprar: () => void;
  /** Posição na grelha, para a entrada em cascata. */
  indice?: number;
}

const ItemLojaCard = ({ item, desbloqueado, onComprar, indice = 0 }: Props) => {
  const reduce = useReducedMotion() ?? false;
  const botao = botaoPorContraste(item.cor);
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={reduce ? undefined : { y: -3 }}
      transition={
        reduce
          ? { duration: 0 }
          : { type: "spring", stiffness: 300, damping: 24, delay: indice * 0.05 }
      }
      className="flex flex-col rounded-k-lg border-2 border-k-line bg-k-surface p-3 sm:p-4"
      style={{ boxShadow: `0 5px 0 hsl(${item.cor} / 0.45)` }}
    >
      <div
        className="mb-3 flex h-28 w-full items-center justify-center overflow-hidden rounded-k-md border-2"
        style={{
          background: `linear-gradient(135deg, hsl(${item.cor} / 0.26), hsl(${item.cor} / 0.08))`,
          borderColor: `hsl(${item.cor} / 0.35)`,
        }}
      >
        {item.imagem ? (
          <ItemLojaIcone item={item} tamanho="md" alt={item.nome} />
        ) : (
          <span
            className="grid h-16 w-16 place-items-center rounded-k-pill border-2 border-k-line bg-k-surface shadow-[0_4px_0_hsl(var(--k-line))]"
            aria-hidden
          >
            <ItemLojaIcone item={item} tamanho="md" />
          </span>
        )}
      </div>

      <h3 className="k-body font-extrabold leading-tight text-k-ink">{item.nome}</h3>
      <p className="k-body-sm mt-1 flex-1 leading-snug text-k-ink-muted">{item.descricao}</p>

      <motion.button
        type="button"
        onClick={onComprar}
        disabled={desbloqueado}
        aria-label={
          desbloqueado
            ? `${item.nome}: já tens`
            : `Comprar ${item.nome} por ${item.preco} diamantes`
        }
        whileTap={desbloqueado || reduce ? undefined : { scale: 0.97, y: 2 }}
        className={`mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-k-md px-3 text-base font-extrabold transition-[filter,box-shadow] duration-kfast focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-surface disabled:cursor-default motion-reduce:transition-none ${
          desbloqueado
            ? "border-2 border-k-line bg-k-sunken text-k-ink-muted"
            : "hover:brightness-[0.97] active:translate-y-0.5 active:shadow-none motion-reduce:active:translate-y-0"
        }`}
        style={desbloqueado ? undefined : botao}
      >
        {desbloqueado ? (
          <>
            <Check className="h-5 w-5" strokeWidth={2.5} aria-hidden /> Já tens
          </>
        ) : (
          <>
            <DiamanteNegro className="h-5 w-5" aria-hidden />
            <span className="k-num">{item.preco.toLocaleString()}</span>
          </>
        )}
      </motion.button>
    </motion.div>
  );
};

export default ItemLojaCard;
