/**
 * PremiumPackCard — cartão único do clube Kwendi VIP (acesso antecipado).
 * Hero em gradiente quente (tokens), 4 benefícios curtos e um só CTA:
 * entrar na lista VIP ($5 / 3 meses). O registo fica em localStorage.
 */
import { motion, useReducedMotion } from "framer-motion";
import { Users } from "lucide-react";
import KwendiIcon, { type KwendiIconName } from "@/components/icons/KwendiIcon";
import { Button } from "@/components/kwendi/Button";

const FUNDO =
  "linear-gradient(140deg, hsl(var(--k-yellow-500)) 0%, hsl(var(--k-yellow-500)) 42%, hsl(var(--k-orange-500)) 100%)";

const PERKS: { arte: KwendiIconName; txt: string }[] = [
  { arte: "chamaAcesa", txt: "Chama eterna" },
  { arte: "coracao", txt: "Vidas infinitas" },
  { arte: "pensador", txt: "IA com sotaque angolano" },
  { arte: "tambor", txt: "Cultura sem bloqueios" },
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
      className="relative overflow-hidden rounded-k-lg border-2 border-k-yellow-700 p-4 text-k-ink shadow-[0_5px_0_hsl(var(--k-yellow-700))] sm:p-5"
      style={{ background: FUNDO }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-k-pill bg-k-surface/25"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-16 -left-12 h-44 w-44 rounded-k-pill bg-k-surface/15"
      />

      <div className="relative">
        <div className="mb-3 flex items-start gap-3">
          <span
            className="grid h-12 w-12 shrink-0 place-items-center rounded-k-md border-2 border-k-yellow-700 bg-k-surface"
            aria-hidden
          >
            <KwendiIcon name="perfilComCoroa" className="h-7 w-7" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="k-overline font-extrabold text-k-brown-800">Kwendi VIP</p>
            <h3 className="k-h2 leading-tight text-k-ink">Joga sem limites</h3>
          </div>
          <span className="inline-flex shrink-0 items-center rounded-k-pill bg-k-ink px-2.5 py-1 k-caption font-extrabold uppercase tracking-wide text-k-paper">
            Vagas limitadas
          </span>
        </div>

        <p className="mb-3 k-body-sm font-bold leading-snug text-k-ink">
          Acesso antecipado para os primeiros exploradores.
        </p>

        <ul className="mb-3 grid grid-cols-2 gap-2">
          {PERKS.map((p) => (
            <li
              key={p.txt}
              className="flex items-center gap-2 rounded-k-md border border-k-yellow-700/25 bg-k-surface/85 px-2.5 py-2"
            >
              <KwendiIcon name={p.arte} className="h-5 w-5 shrink-0" />
              <span className="min-w-0 k-caption font-extrabold leading-tight text-k-ink">
                {p.txt}
              </span>
            </li>
          ))}
        </ul>

        <div className="mb-3 flex items-center justify-between gap-2 rounded-k-md bg-k-surface/85 px-3 py-2">
          <p className="flex items-baseline gap-1 text-k-ink">
            <span className="k-num text-2xl font-extrabold leading-none">$5</span>
            <span className="k-body-sm font-bold text-k-ink-muted">/ 3 meses</span>
          </p>
          <p className="k-caption font-bold text-k-ink-muted">Sem renovação automática</p>
        </div>

        {jaInteressado ? (
          <Button variant="secondary" block onClick={onInteresse}>
            Estás na lista VIP · Retirar
          </Button>
        ) : (
          <Button variant="secondary" block onClick={onInteresse}>
            <KwendiIcon name="chamaAcesa" className="h-5 w-5" aria-hidden />
            Quero ser VIP
          </Button>
        )}

        {totalInteressados > 0 && (
          <p className="mt-2.5 flex items-center justify-center gap-1.5 k-caption font-extrabold text-k-brown-800">
            <Users className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden />
            <span>
              Já somos <span className="k-num">{totalInteressados}</span> exploradores
            </span>
          </p>
        )}
      </div>
    </motion.div>
  );
};

export default PremiumPackCard;
