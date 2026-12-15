/**
 * ConquistaCard — badge circular para o grid de conquistas.
 */
import { motion, useReducedMotion } from "framer-motion";
import { CATEGORIA_INFO, type ConquistaDef } from "@/data/conquistas";
import type { ConquistaView } from "@/hooks/useMissoes";
import BadgeStar from "./BadgeStar";

interface Props {
  conquista: ConquistaView;
  onClick: () => void;
}

const ConquistaCard = ({ conquista, onClick }: Props) => {
  const reduce = useReducedMotion() ?? false;
  const { titulo, categoria, meta, progresso, desbloqueada, badge } = conquista;
  const cor = CATEGORIA_INFO[categoria].cor;
  const pct = Math.min(100, (progresso / meta) * 100);

  return (
    <motion.button
      type="button"
      whileTap={reduce ? undefined : { scale: 0.93 }}
      onClick={onClick}
      aria-label={`${titulo} — ${desbloqueada ? "desbloqueada" : `progresso ${progresso} de ${meta}`}`}
      className="group flex min-h-12 flex-col items-center gap-2 rounded-k-md p-1 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
    >
      <div className="relative">
        <motion.div
          className="grid h-20 w-20 place-items-center"
          animate={desbloqueada && !reduce ? { y: [0, -2, 0] } : undefined}
          transition={desbloqueada && !reduce ? { duration: 2.4, repeat: Infinity } : undefined}
          style={{
            filter: desbloqueada
              ? `drop-shadow(0 4px 6px hsl(${cor} / 0.45))`
              : "drop-shadow(0 2px 3px hsl(var(--k-scrim) / 0.18))",
          }}
        >
          <BadgeStar cor={badge} locked={!desbloqueada} className="h-full w-full" />
        </motion.div>

        {!desbloqueada && progresso > 0 && (
          <div className="absolute -bottom-1 left-1 right-1 h-1.5 overflow-hidden rounded-k-pill bg-k-line">
            <div
              className="h-full rounded-k-pill"
              style={{ width: `${pct}%`, background: `hsl(${cor})` }}
            />
          </div>
        )}
      </div>
      <p
        className={`px-1 text-center k-caption leading-tight ${
          desbloqueada ? "text-k-ink" : "text-k-ink-muted"
        }`}
      >
        {titulo}
      </p>
    </motion.button>
  );
};

export default ConquistaCard;
export type { ConquistaDef };
