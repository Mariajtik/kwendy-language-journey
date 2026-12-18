/**
 * MissaoCard — card individual de missão com relevo 3D, selo de arte,
 * barra de progresso e botão de resgate. Missões prontas a resgatar
 * recebem um brilho dourado em pulso.
 */
import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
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
  const pronta = concluida && !resgatada;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative rounded-k-lg border-2 p-3.5 transition-colors ${
        resgatada
          ? "border-k-line bg-k-sunken/60 opacity-70"
          : pronta
            ? "border-k-yellow-500 bg-k-surface shadow-[0_4px_0_hsl(var(--k-yellow-700))]"
            : "border-k-line bg-k-surface shadow-[0_4px_0_hsl(var(--k-line))]"
      }`}
    >
      {/* Brilho dourado em pulso quando a missão está pronta a resgatar */}
      {pronta && !reduce && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-k-lg"
          animate={{
            boxShadow: [
              "0 0 0 0px hsl(var(--k-yellow-500) / 0)",
              "0 0 0 4px hsl(var(--k-yellow-500) / 0.35)",
              "0 0 0 0px hsl(var(--k-yellow-500) / 0)",
            ],
          }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      <div className="relative flex items-start gap-3">
        <div
          className="grid h-14 w-14 shrink-0 place-items-center rounded-k-md border-2"
          style={{
            background: resgatada ? "hsl(var(--k-sunken))" : `hsl(${cor} / 0.16)`,
            borderColor: resgatada ? "hsl(var(--k-line))" : `hsl(${cor} / 0.5)`,
            boxShadow: resgatada ? "none" : `0 3px 0 hsl(${cor} / 0.4)`,
          }}
          aria-hidden
        >
          {resgatada ? (
            <Check className="h-6 w-6 text-k-ink-muted" strokeWidth={3} />
          ) : (
            <MissaoArte id={id} acao={acao} className="h-8 w-8" />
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
              tone={pronta ? "yellow" : "green"}
              label={`${progresso} de ${meta}`}
              className="flex-1"
            />
            <span className="k-num k-caption text-k-ink-muted">
              {progresso}/{meta}
            </span>
          </div>

          {pronta && (
            <motion.div
              initial={reduce ? false : { scale: 0.9, opacity: 0 }}
              animate={
                reduce
                  ? { scale: 1, opacity: 1 }
                  : { scale: [1, 1.02, 1], opacity: 1 }
              }
              transition={
                reduce
                  ? undefined
                  : { scale: { duration: 1.8, repeat: Infinity, ease: "easeInOut" } }
              }
              className="mt-3"
            >
              <Button variant="gold" size="md" block onClick={onResgatar}>
                <KwendiIcon name="estrela" className="h-5 w-5" aria-hidden /> Resgatar
              </Button>
            </motion.div>
          )}
        </div>
      </div>
    </motion.article>
  );
};

export default MissaoCard;
