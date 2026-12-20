/**
 * ItemLojaCard — cartão 3D no estilo de jogo da Loja.
 * Estrutura em duas camadas em todos os ecrãs: topo com o azulejo do ícone
 * (cor do item só aqui) e o texto; base com o botão de compra de largura
 * total, para os botões ficarem sempre alinhados. Cartão neutro
 * (k-surface + k-line) para cumprir a regra "um acento preenchido por ecrã"
 * do DESIGN.md. Mostra um badge "Tens: N"/"Desbloqueado" quando o item
 * já está na mochila.
 */
import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import DiamanteNegro from "@/components/icons/DiamanteNegro";
import ItemLojaIcone from "@/components/loja/ItemLojaIcone";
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

const ItemLojaCard = ({
  item,
  desbloqueado,
  quantidadePossuida = 0,
  microBadge,
  onComprar,
  indice = 0,
}: Props) => {
  const reduce = useReducedMotion() ?? false;
  const etiquetaPossuido = desbloqueado
    ? "Desbloqueado"
    : quantidadePossuida > 0
    ? `Tens: ${quantidadePossuida}`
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
      className="flex h-full flex-col gap-3 rounded-k-lg border-2 border-k-line bg-k-surface p-3 shadow-k-rest sm:p-4"
    >
      <div className="flex items-start gap-3 sm:flex-col sm:gap-0">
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
              className="grid h-14 w-14 place-items-center rounded-k-pill border-2 border-k-line bg-k-surface shadow-[0_3px_0_hsl(var(--k-line))]"
              aria-hidden
            >
              <ItemLojaIcone item={item} tamanho="md" />
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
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
        whileTap={desbloqueado || reduce ? undefined : { scale: 0.98, y: 2 }}
        className={`mt-auto inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-k-md border-2 px-4 text-base font-extrabold transition-[transform,box-shadow,background-color] duration-kfast focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-surface motion-reduce:transition-none motion-reduce:active:translate-y-0 ${
          desbloqueado
            ? "cursor-default border-k-line bg-k-sunken text-k-ink-muted"
            : "border-k-line-strong bg-k-surface text-k-ink shadow-[0_4px_0_hsl(var(--k-line-strong))] hover:bg-k-paper active:translate-y-0.5 active:shadow-none"
        }`}
      >
        {desbloqueado ? (
          <>
            <Check className="h-5 w-5" strokeWidth={2.5} aria-hidden /> Já tens
          </>
        ) : (
          <>
            <span>Comprar</span>
            <DiamanteNegro className="h-5 w-5" aria-hidden />
            <span className="k-num">{item.preco.toLocaleString()}</span>
          </>
        )}
      </motion.button>
    </motion.div>
  );
};

export default ItemLojaCard;
