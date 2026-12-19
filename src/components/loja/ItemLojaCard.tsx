/**
 * ItemLojaCard — cartão 3D no estilo de jogo da Loja.
 * No telemóvel: azulejo horizontal (arte à esquerda, nome/descrição ao
 * centro, botão de preço à direita). A partir de `sm`: cartão vertical
 * de 2 colunas. Mostra um badge "Tens: N"/"Desbloqueado" quando o item
 * já está na mochila.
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
  /** Quantidade já possuída (power-ups, baús, vidas extra). */
  quantidadePossuida?: number;
  /** Micro-badge de destaque (ex.: "Essencial", "Mais Popular"). */
  microBadge?: string;
  onComprar: () => void;
  /** Posição na grelha, para a entrada em cascata. */
  indice?: number;
}

const ItemLojaCard = ({ item, desbloqueado, quantidadePossuida = 0, microBadge, onComprar, indice = 0 }: Props) => {
  const reduce = useReducedMotion() ?? false;
  const botao = botaoPorContraste(item.cor);
  const temPossuido = desbloqueado || quantidadePossuida > 0;
  const etiquetaPossuido = desbloqueado
    ? "Desbloqueado"
    : quantidadePossuida > 1
    ? `Tens: ${quantidadePossuida}`
    : quantidadePossuida === 1
    ? "Tens: 1"
    : null;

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
      className="flex flex-row items-start gap-3 rounded-k-lg border-2 border-k-line bg-k-surface p-3 sm:flex-col sm:items-stretch sm:p-4"
      style={{ boxShadow: `0 5px 0 hsl(${item.cor} / 0.45)` }}
    >
      <div
        className="flex h-[5.5rem] w-[5.5rem] shrink-0 items-center justify-center overflow-hidden rounded-k-md border-2 sm:mb-3 sm:h-28 sm:w-full"
        style={{
          background: `linear-gradient(135deg, hsl(${item.cor} / 0.26), hsl(${item.cor} / 0.08))`,
          borderColor: `hsl(${item.cor} / 0.35)`,
        }}
      >
        {item.imagem ? (
          <ItemLojaIcone item={item} tamanho="md" alt={item.nome} />
        ) : (
          <span
            className="grid h-12 w-12 place-items-center rounded-k-pill border-2 border-k-line bg-k-surface shadow-[0_4px_0_hsl(var(--k-line))] sm:h-16 sm:w-16"
            aria-hidden
          >
            <ItemLojaIcone item={item} tamanho="md" />
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3 className="k-body font-extrabold leading-tight text-k-ink">{item.nome}</h3>
            {microBadge && (
              <span className="inline-flex items-center rounded-k-pill border border-k-yellow-700 bg-k-yellow-500 px-2 py-0.5 k-caption font-extrabold uppercase tracking-wide text-k-yellow-800">
                {microBadge}
              </span>
            )}
            {etiquetaPossuido && (
              <span className="inline-flex items-center rounded-k-pill border border-k-line bg-k-sunken px-2 py-0.5 k-caption font-extrabold text-k-ink-muted">
                {etiquetaPossuido}
              </span>
            )}
          </div>
          <p className="k-body-sm mt-1 leading-snug text-k-ink-muted">{item.descricao}</p>
        </div>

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
          className={`inline-flex min-h-12 shrink-0 items-center justify-center gap-2 self-end rounded-k-md px-4 text-base font-extrabold transition-[filter,box-shadow] duration-kfast focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-surface disabled:cursor-default motion-reduce:transition-none sm:mt-auto sm:w-full sm:self-stretch ${desbloqueado ? "border-2 border-k-line bg-k-sunken text-k-ink-muted" : "hover:brightness-[0.97] active:translate-y-0.5 active:shadow-none motion-reduce:active:translate-y-0"}`}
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
      </div>
    </motion.div>
  );
};

export default ItemLojaCard;
