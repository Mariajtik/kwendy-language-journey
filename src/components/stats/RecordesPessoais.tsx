/**
 * RecordesPessoais — grelha 2 colunas com recordes pessoais.
 * Tokens Kwendi; respeita reduce-motion.
 */
import KwendiIcon from "@/components/icons/KwendiIcon";
import { Card } from "@/components/kwendi/Card";
import { cn } from "@/lib/utils";

export type Recordes = {
  maiorOfensiva: number;
  diaMaisProdutivoXp: number;
  diaMaisProdutivoData: string | null;
  totalLicoes: number;
};

function formatarDataCurta(iso: string | null): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("pt-PT", { day: "numeric", month: "short" });
  } catch {
    return iso;
  }
}

const Recorde = ({
  icone,
  valor,
  label,
  sub,
}: {
  icone: React.ReactNode;
  valor: string;
  label: string;
  sub?: string;
}) => (
  <Card tone="raised" className="flex flex-col gap-1 p-4">
    <div className="flex items-center gap-2">
      <div className="grid h-9 w-9 place-items-center rounded-k-md bg-k-red-50 text-k-red-700">
        {icone}
      </div>
      <span className="k-h2 k-num text-k-ink">{valor}</span>
    </div>
    <span className="k-caption font-extrabold text-k-ink">{label}</span>
    {sub && <span className="k-caption text-k-ink-muted">{sub}</span>}
  </Card>
);

export const RecordesPessoais = ({ recordes }: { recordes: Recordes }) => (
  <div className="grid grid-cols-2 gap-3">
    <Recorde
      icone={<KwendiIcon name="chamaAcesa" className="h-5 w-5" />}
      valor={String(recordes.maiorOfensiva)}
      label="Maior Ofensiva"
      sub="dias seguidos"
    />
    <Recorde
      icone={<KwendiIcon name="calendario" className="h-5 w-5" />}
      valor={String(recordes.diaMaisProdutivoXp)}
      label="Dia Mais Produtivo"
      sub={formatarDataCurta(recordes.diaMaisProdutivoData)}
    />
    <Recorde
      icone={<KwendiIcon name="livro" className="h-5 w-5" />}
      valor={String(recordes.totalLicoes)}
      label="Total de Lições"
      sub="concluídas"
    />
  </div>
);

export default RecordesPessoais;
