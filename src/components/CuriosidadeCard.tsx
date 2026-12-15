/**
 * CuriosidadeCard — card da grid de Curiosidades.
 */
import { motion, useReducedMotion } from "framer-motion";
import {
  Trees,
  Crown,
  Sparkles,
  Rabbit,
  Flower2,
  UtensilsCrossed,
  BookOpen,
  Scissors,
  Languages,
  Mountain,
  TreePine,
  Waves,
  TreeDeciduous,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { CATEGORIAS, type Curiosidade } from "@/data/curiosidades";

const ICON_MAP: Record<string, LucideIcon> = {
  imbondeiro: Trees,
  nzinga: Crown,
  pensador: Sparkles,
  palanca: Rabbit,
  welwitschia: Flower2,
  mufete: UtensilsCrossed,
  "agostinho-neto": BookOpen,
  nontombi: Scissors,
  umbundu: Languages,
  tundavala: Mountain,
  maiombe: TreePine,
  kalandula: Waves,
  mussivi: TreeDeciduous,
};

interface Props {
  item: Curiosidade;
  onOpen: () => void;
}

const CuriosidadeCard = ({ item, onOpen }: Props) => {
  const reduce = useReducedMotion() ?? false;
  const cat = CATEGORIAS[item.categoria];
  const Icon = ICON_MAP[item.id] ?? Sparkles;
  const color = `hsl(var(${cat.token}))`;

  return (
    <motion.article
      layout={!reduce}
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
      transition={{ duration: reduce ? 0 : 0.3 }}
      whileTap={reduce ? undefined : { scale: 0.98 }}
      onClick={onOpen}
      className="group cursor-pointer overflow-hidden rounded-k-lg border border-k-line bg-k-surface shadow-k-rest"
    >
      {/* Hero */}
      <motion.div
        layoutId={reduce ? undefined : `cur-hero-${item.id}`}
        className="relative aspect-[16/10] overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${color} 0%, hsl(var(${cat.token}) / 0.6) 100%)`,
        }}
      >
        {/* Camada base: gradiente + ícone (revelado em hover) */}
        <Icon
          className="pointer-events-none absolute -bottom-4 -right-4 h-40 w-40 text-k-surface/35"
          strokeWidth={1.5}
          aria-hidden
        />
        {/* Camada de foto — desvanece no hover para revelar o gradiente */}
        {item.imagem && (
          <div className="absolute inset-0 transition-opacity duration-500 ease-out group-hover:opacity-0 motion-reduce:transition-none">
            <img
              src={item.imagem}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
            {/* Overlay tonal da categoria (mistura o gradiente com a foto) */}
            <div
              className="absolute inset-0 opacity-50 mix-blend-multiply"
              style={{
                background: `linear-gradient(135deg, ${color} 0%, hsl(var(${cat.token}) / 0.6) 100%)`,
              }}
            />
            {/* Gradiente escuro para legibilidade */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, transparent 40%, hsl(var(--k-scrim) / 0.6) 100%)",
              }}
            />
          </div>
        )}
        {/* Badge */}
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-k-pill bg-k-surface/95 px-3 py-1.5 k-overline text-k-ink">
          <span aria-hidden className="inline-block h-2.5 w-2.5 rounded-k-pill" style={{ background: color }} />
          {cat.label}
        </span>
      </motion.div>

      {/* Body */}
      <div className="p-4">
        <h3 className="k-h3 leading-tight text-k-ink">
          {item.titulo}
        </h3>
        <p className="k-caption mt-1 text-k-ink-muted">
          {item.subtitulo}
        </p>
        <p
          className="k-body-sm mt-2 leading-relaxed text-k-ink-muted"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {item.resumo}
        </p>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
          className="mt-3 inline-flex min-h-12 items-center gap-1.5 rounded-k-pill bg-k-red-600 px-4 k-caption uppercase tracking-wide text-k-surface transition-colors duration-kfast hover:bg-k-red-700 active:bg-k-red-700 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
        >
          Saber mais
          <ArrowRight className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </motion.article>
  );
};

export default CuriosidadeCard;
