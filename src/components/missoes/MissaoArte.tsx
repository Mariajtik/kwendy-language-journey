/**
 * MissaoArte — bespoke art for each mission icon.
 * Uses the Kwendi icon set and the 3D trophy asset instead of Lucide icons.
 */
import KwendiIcon, { type KwendiIconName } from "@/components/icons/KwendiIcon";
import trofeu from "@/assets/missoes/trofeu.png";
import type { AcaoTipo } from "@/data/missoes";

const POR_ACAO: Record<AcaoTipo, KwendiIconName> = {
  licao_completa: "livro",
  audio_ouvido: "fones",
  palavra_traduzida: "lingua",
  resposta_correta_seguida: "chamaAcesa",
  minuto_pratica: "relogio",
  historia_concluida: "pergaminho",
  curiosidade_lida: "pensador",
};

const POR_ID: Record<string, KwendiIconName | "trofeu"> = {
  "s-licoes": "trofeu",
  "e-independencia": "estrela",
};

export const MissaoArte = ({
  id,
  acao,
  className = "h-6 w-6",
}: {
  id: string;
  acao: AcaoTipo;
  className?: string;
}) => {
  const arte = POR_ID[id];
  if (arte === "trofeu") {
    return <img src={trofeu} alt="" aria-hidden className={className} style={{ objectFit: "contain" }} />;
  }
  return <KwendiIcon name={arte ?? POR_ACAO[acao]} className={className} />;
};

export default MissaoArte;
