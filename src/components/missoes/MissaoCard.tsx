/**
 * MissaoCard — card individual de missão com barra de progresso e botão de resgate.
 */
import { motion, useReducedMotion } from "framer-motion";
import { Check, Gift } from "lucide-react";
import DiamanteNegro from "@/components/icons/DiamanteNegro";
import KwendiIcon from "@/components/icons/KwendiIcon";
import MissaoArte from "@/components/missoes/MissaoArte";
import { Button } from "@/components/kwendi/Button";
import { ProgressBar } from "@/components/kwendi/ProgressBar";
import type { MissaoView } from "@/hooks/useMissoes";

interface Props {
  missao: MissaoView;
  onResgatar: () => void;
}

const MissaoCard = ({ missao, onResgatar }: Props) => {
  const reduce = useReducedMotion() ?? false;
  const { id, acao, titulo, descricao, cor, meta, progresso, concluida, resgatada, recompensa } = missao;
  const pct = Math.min(100, (progresso / meta) * 100);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative rounded-k-lg border p-3.5 transition-colors ${
        resgatada ? "border-k-line bg-k-sunken/60 opacity-70" : "border-k-line bg-k-surface shadow-k-rest"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className="grid h-12 w-12 shrink-0 place-items-center rounded-k-md"
          style={{ background: `hsl(${cor} / 0.18)`, color: `hsl(${cor})` }}
          aria-hidden
        >
          {resgatada ? (
            <Check className="h-6 w-6" strokeWidth={3} />
          ) : (
            <MissaoArte id={id} acao={acao} className="h-7 w-7" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="k-body-sm truncate font-extrabold leading-tight text-k-ink">
                {titulo}
              </h3>
              <p className="k-caption mt-1 leading-snug text-k-ink-muted">
                {descricao}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2 k-caption">
              <span className="inline-flex items-center gap-0.5 text-k-yellow-700">
                <KwendiIcon name="raioxp" className="h-4 w-4" />
                {recompensa.xp}
              </span>
              <span className="inline-flex items-center gap-0.5 text-k-ink">
                <DiamanteNegro className="h-4 w-4" />
                {recompensa.diamantes}
              </span>
              {recompensa.bau && <KwendiIcon name="bau" className="h-4 w-4" />}
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <ProgressBar
              value={pct}
              tone="green"
              label={`${progresso} de ${meta}`}
              className="flex-1"
            />
            <span className="k-num k-caption text-k-ink-muted">
              {progresso}/{meta}
            </span>
          </div>

          {concluida && !resgatada && (
            <motion.div
              initial={reduce ? false : { scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mt-3"
            >
              <Button variant="green" size="md" block onClick={onResgatar}>
                <Gift className="h-4 w-4" aria-hidden /> Resgatar
              </Button>
            </motion.div>
          )}
        </div>
      </div>
    </motion.article>
  );
};

export default MissaoCard;
