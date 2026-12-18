/**
 * CuriosidadeCard — card premium para a grid de Curiosidades.
 */
import { motion, useReducedMotion } from "framer-motion";
import KwendiIcon, { type KwendiIconName } from "@/components/icons/KwendiIcon";
import { CATEGORIAS, type Curiosidade } from "@/data/curiosidades";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<string, KwendiIconName> = {
  imbondeiro: "imbondeiro",
  nzinga: "nzinga",
  pensador: "pensador",
  palanca: "palanca",
  welwitschia: "welwitschia",
  mufete: "mufete",
  "agostinho-neto": "agostinhoNeto",
  nontombi: "nontombi",
  umbundu: "umbundu",
  tundavala: "tundavala",
  maiombe: "maiombe",
  kalandula: "kalandula",
  mussivi: "mussivi",
};

interface Props {
  item: Curiosidade;
  onOpen: () => void;
}

const CuriosidadeCard = ({ item, onOpen }: Props) => {
  const reduced = useReducedMotion();
  const cat = CATEGORIAS[item.categoria];
  const iconName = ICON_MAP[item.id] ?? "estrela";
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
        {/* Camada base: gradiente + arte (revelada em hover) */}
        <KwendiIcon
          name={iconName}
          className="pointer-events-none absolute -right-2 -bottom-2 h-36 w-36 opacity-90 drop-shadow-md"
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
