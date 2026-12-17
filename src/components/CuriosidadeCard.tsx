/**
 * CuriosidadeCard — card premium para a grid de Curiosidades.
 */
import type { ComponentType } from "react";
import { motion, useReducedMotion } from "framer-motion";
import KwendiIcon from "@/components/icons/KwendiIcon";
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
  type LucideIcon,
} from "lucide-react";
import { CATEGORIAS, type Curiosidade } from "@/data/curiosidades";
import { cn } from "@/lib/utils";

const PensadorIcon = ({ className }: { className?: string; strokeWidth?: number }) => (
  <KwendiIcon name="pensador" className={className} />
);

const ICON_MAP: Record<string, ComponentType<{ className?: string; strokeWidth?: number }> | LucideIcon> = {
  imbondeiro: Trees,
  nzinga: Crown,
  pensador: PensadorIcon,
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
  const reduced = useReducedMotion();
  const cat = CATEGORIAS[item.categoria];
  const Icon = ICON_MAP[item.id] ?? Sparkles;
  const color = `hsl(var(${cat.token}))`;
  const tinta = `hsl(var(${cat.tinta}))`;

  return (
    <motion.article
      layout
      initial={reduced ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: reduced ? 0 : 0.3 }}
      whileTap={reduced ? undefined : { scale: 0.97 }}
      onClick={onOpen}
      className="group cursor-pointer rounded-k-lg overflow-hidden border-2 border-k-line bg-k-surface shadow-[0_4px_0_hsl(var(--k-line))]"
    >
      {/* Hero */}
      <motion.div
        layoutId={`cur-hero-${item.id}`}
        className="relative aspect-[16/10] overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${color} 0%, hsl(var(${cat.token}) / 0.6) 100%)`,
        }}
      >
        {/* Camada base: gradiente + ícone (revelado em hover) */}
        <Icon
          className="absolute -right-4 -bottom-4 w-40 h-40 pointer-events-none text-k-surface/35"
          strokeWidth={1.5}
          aria-hidden
        />
        {/* Camada de foto — desvanece no hover para revelar o gradiente */}
        {item.imagem && (
          <div className="absolute inset-0 transition-opacity duration-500 ease-out group-hover:opacity-0">
            <img
              src={item.imagem}
              alt={item.titulo}
              className="absolute inset-0 w-full h-full object-cover"
            />
            {/* Overlay tonal da categoria (mistura o gradiente com a foto) */}
            <div
              className="absolute inset-0 mix-blend-multiply opacity-50"
              style={{
                background: `linear-gradient(135deg, ${color} 0%, hsl(var(${cat.token}) / 0.6) 100%)`,
              }}
            />
            {/* Gradiente escuro para legibilidade */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, transparent 40%, hsl(var(--k-scrim) / 0.55) 100%)",
              }}
            />
          </div>
        )}
        {/* Badge */}
        <span
          className="absolute top-3 left-3 px-3 py-1 rounded-k-pill k-overline bg-k-surface"
          style={{ color: tinta }}
        >
          {cat.label}
        </span>
      </motion.div>

      {/* Body */}
      <div className="p-4">
        <h3 className="text-lg font-extrabold text-k-ink leading-tight">
          {item.titulo}
        </h3>
        <p className="k-caption mt-0.5" style={{ color: tinta }}>
          {item.subtitulo}
        </p>
        <p
          className="k-body-sm text-k-ink-muted mt-2 leading-relaxed"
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
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
          className={cn(
            "mt-3 min-h-12 px-4 rounded-k-pill k-caption font-extrabold text-k-ink border-2 border-k-line transition-transform active:scale-95 motion-reduce:active:scale-100",
            "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-surface",
          )}
          style={{ background: color }}
        >
          Saber mais
        </button>
      </div>
    </motion.article>
  );
};

export default CuriosidadeCard;
