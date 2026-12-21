/**
 * PremiumPackCard — cartão único do clube Kwendi Ouro (acesso antecipado).
 * Apresenta os 3 benefícios principais e uma só ação: entrar na lista VIP
 * ($5 / 3 meses). O registo fica em localStorage e mostra quantos
 * exploradores já estão na lista.
 * Superfície plana, só com tokens semânticos e um único acento (amarelo).
 */
import { motion, useReducedMotion } from "framer-motion";
import { Users } from "lucide-react";
import KwendiIcon, { type KwendiIconName } from "@/components/icons/KwendiIcon";
import { Button } from "@/components/kwendi/Button";

const PERKS: { arte: KwendiIconName; titulo: string; txt: string }[] = [
  {
    arte: "coracao",
    titulo: "Vidas infinitas e chama protegida",
    txt: "Pratica ao teu ritmo, sem medo de errar ou perder a ofensiva.",
  },
  {
    arte: "pensador",
    titulo: "IA com sotaque angolano",
    txt: "Conversa e pronúncia como se estivesses em Luanda, Huambo ou Benguela.",
  },
  {
    arte: "tambor",
    titulo: "Biblioteca cultural completa",
    txt: "Todas as lendas, músicas e provérbios, sem bloqueio de gemas.",
  },
];

interface Props {
  onInteresse: () => void;
  jaInteressado?: boolean;
  totalInteressados: number;
}

const PremiumPackCard = ({ onInteresse, jaInteressado = false, totalInteressados }: Props) => {
  const reduce = useReducedMotion() ?? false;
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
      className="rounded-k-lg border-2 border-k-yellow-700 bg-k-surface p-4 sm:p-5"
    >
      <div className="mb-3 flex items-start gap-3">
        <span
          className="grid h-12 w-12 shrink-0 place-items-center rounded-k-md border-2 border-k-yellow-700 bg-k-yellow-500 text-k-yellow-800"
          aria-hidden
        >
          <KwendiIcon name="perfilComCoroa" className="h-7 w-7" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="k-overline font-extrabold text-k-brown-700">Kwendi Ouro</p>
          <h3 className="k-h2 leading-tight text-k-ink">Acesso antecipado</h3>
        </div>
        <span className="inline-flex shrink-0 items-center rounded-k-pill border border-k-yellow-700 bg-k-yellow-500 px-2.5 py-1 k-caption font-extrabold uppercase tracking-wide text-k-yellow-800">
          Vagas limitadas
        </span>
      </div>

      <p className="mb-4 k-body-sm leading-snug text-k-ink-muted">
        O clube para quem quer ir mais longe. Entra na lista VIP e garante o teu lugar.
      </p>

      <ul className="mb-4 space-y-3">
        {PERKS.map((p) => (
          <li key={p.titulo} className="flex items-start gap-3">
            <span
              className="grid h-10 w-10 shrink-0 place-items-center rounded-k-md border border-k-line bg-k-paper text-k-brown-700"
              aria-hidden
            >
              <KwendiIcon name={p.arte} className="h-6 w-6" />
            </span>
            <span className="min-w-0 pt-0.5">
              <span className="block k-body-sm font-extrabold leading-snug text-k-ink">{p.titulo}</span>
              <span className="block k-caption leading-snug text-k-ink-muted">{p.txt}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="mb-4 flex items-baseline justify-between gap-2 border-t border-k-line pt-3">
        <p className="k-body font-extrabold text-k-ink">
          $5 <span className="k-body-sm font-bold text-k-ink-muted">/ 3 meses</span>
        </p>
        <p className="k-caption text-k-ink-muted">Sem renovação automática.</p>
      </div>

      {jaInteressado ? (
        <Button variant="secondary" block onClick={onInteresse}>
          Estás na lista VIP · Retirar
        </Button>
      ) : (
        <Button variant="gold" block onClick={onInteresse}>
          Entrar na lista VIP
        </Button>
      )}

      {totalInteressados > 0 && (
        <p className="mt-2.5 flex items-center justify-center gap-1.5 k-caption font-bold text-k-ink-muted">
          <Users className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden />
          <span>
            Já somos <span className="k-num text-k-ink">{totalInteressados}</span> exploradores
          </span>
        </p>
      )}
    </motion.div>
  );
};

export default PremiumPackCard;
