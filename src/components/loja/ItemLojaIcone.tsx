/**
 * ItemLojaIcone — real art for each item in the Loja and Mochila.
 * Items with artwork (chests) show the image. The others use a 2.5D
 * micro-illustration (ItemLojaArte) built from Kwendi colour tokens.
 * No emoji in the UI.
 */
import ItemLojaArte from "@/components/loja/ItemLojaArte";
import type { ItemLoja } from "@/data/loja";

const TAMANHO = {
  sm: { arte: "h-8 w-8", imagem: "h-10 w-10" },
  md: { arte: "h-12 w-12", imagem: "h-20 w-20" },
  lg: { arte: "h-16 w-16", imagem: "h-20 w-20" },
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
  return <ItemLojaArte id={item.id} className={t.arte} />;
};

export default ItemLojaIcone;
