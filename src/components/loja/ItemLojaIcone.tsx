/**
 * ItemLojaIcone — real icon for each item in the Loja and Mochila.
 * Items with artwork (chests) show the image. The others use one lucide icon
 * in a deep shade of the item colour. No emoji in the UI.
 */
import {
  Flame,
  Heart,
  Lightbulb,
  Music,
  Puzzle,
  Sparkles,
  Turtle,
  Waves,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { corIcone } from "@/lib/lojaCor";
import type { ItemId, ItemLoja } from "@/data/loja";

const ICONES: Partial<Record<ItemId, LucideIcon>> = {
  "manter-chama": Flame,
  "dobrador-xp": Zap,
  "dica-extra": Lightbulb,
  "vida-extra": Heart,
  "pacote-fragmentos": Puzzle,
  "desbloqueio-kianda": Waves,
  "desbloqueio-sumbi": Turtle,
  "musicas-tradicionais": Music,
  "curiosidades-extra": Sparkles,
};

const TAMANHO = {
  sm: { icone: "h-6 w-6", imagem: "h-10 w-10" },
  md: { icone: "h-11 w-11", imagem: "h-20 w-20" },
  lg: { icone: "h-14 w-14", imagem: "h-20 w-20" },
} as const;

export const ItemLojaIcone = ({
  item,
  tamanho = "md",
  alt = "",
}: {
  item: ItemLoja;
  tamanho?: keyof typeof TAMANHO;
  alt?: string;
}) => {
  const t = TAMANHO[tamanho];
  if (item.imagem) {
    return <img src={item.imagem} alt={alt} className={`${t.imagem} object-contain`} />;
  }
  const Icone = ICONES[item.id] ?? Sparkles;
  return (
    <Icone
      aria-hidden
      strokeWidth={2.5}
      className={t.icone}
      style={{ color: corIcone(item.cor) }}
    />
  );
};

export default ItemLojaIcone;
