/**
 * ItemLojaCard — card 3D arredondado com imagem/emoji, nome, descrição,
 * preço em diamantes e CTA de compra. A cor do item dá a sombra 3D, o fundo
 * do ícone e o botão; helpers de contraste mantêm o texto AA.
 */
import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import DiamanteNegro from "@/components/icons/DiamanteNegro";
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
      initial={reduce ? false : { opacity: 0, y: 14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={
        reduce
          ? { duration: 0 }
          : { type: "spring", stiffness: 300, damping: 24, delay: indice * 0.05 }
      }
      className="flex flex-col rounded-k-lg border-2 border-k-line bg-k-surface p-3 sm:p-4"
      style={{ boxShadow: `0 5px 0 hsl(${item.cor} / 0.4)` }}
    >
      <div
        className="mb-3 flex h-24 w-full items-center justify-center overflow-hidden rounded-k-md"
        style={{
          background: `linear-gradient(135deg, hsl(${item.cor} / 0.2), hsl(${item.cor} / 0.06))`,
        }}
      >
        {item.imagem ? (
          <img src={item.imagem} alt={item.nome} className="h-20 w-20 object-contain" />
        ) : (
          <span className="text-5xl" aria-hidden>
            {item.emoji}
          </span>
        )}
      </div>

      <h3 className="k-body-sm font-extrabold leading-tight text-k-ink">{item.nome}</h3>
      <p className="k-caption mt-1 flex-1 leading-snug text-k-ink-muted">{item.descricao}</p>

      <motion.button
        type="button"
        onClick={onComprar}
        disabled={desbloqueado}
        whileTap={desbloqueado || reduce ? undefined : { scale: 0.97, y: 2 }}
        className={`mt-3 inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-k-md px-2 text-sm font-extrabold transition-[filter,box-shadow] duration-kfast focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-surface disabled:cursor-default motion-reduce:transition-none ${
          desbloqueado
            ? "bg-k-sunken text-k-ink-muted"
            : "hover:brightness-[0.97] active:translate-y-0.5 active:shadow-none motion-reduce:active:translate-y-0"
        }`}
        style={desbloqueado ? undefined : botao}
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
      </motion.button>
    </motion.div>
  );
};

export default ItemLojaCard;
