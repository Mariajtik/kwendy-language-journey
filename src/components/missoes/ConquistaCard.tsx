/**
 * ConquistaCard — medalha 3D da Sala de Troféus.
 * Bloqueada: moldura na cor da categoria + barra e contagem de progresso.
 * Pronta a resgatar: moldura dourada, brilho pulsante e selo "Resgatar!".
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
  const { titulo, categoria, meta, progresso, desbloqueada, resgatada, badge } = conquista;
  const cor = CATEGORIA_INFO[categoria].cor;
  const pct = Math.min(100, (progresso / meta) * 100);
  const pronta = desbloqueada && !resgatada;

  return (
    <motion.button
      type="button"
      whileTap={reduce ? undefined : { scale: 0.93 }}
      onClick={onClick}
      aria-label={`${titulo} — ${
        pronta
          ? "pronta a resgatar"
          : desbloqueada
            ? "desbloqueada"
            : `progresso ${progresso} de ${meta}`
      }`}
      className={`group relative flex min-h-12 flex-col items-center rounded-k-md border-2 px-1.5 pb-2 pt-4 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 ${
        pronta
          ? "border-k-yellow-500 bg-k-yellow-50 shadow-[0_4px_0_hsl(var(--k-yellow-700))]"
          : desbloqueada
            ? "border-k-line bg-k-surface shadow-[0_3px_0_hsl(var(--k-line))]"
            : "border-k-line bg-k-paper"
      }`}
    >
      {pronta && (
        <motion.span
          className="absolute -top-2.5 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-k-pill border-2 border-k-yellow-700 bg-k-yellow-500 px-2 py-0.5 k-caption font-extrabold uppercase tracking-wide text-k-yellow-800 shadow-[0_2px_0_hsl(var(--k-yellow-700))]"
          animate={reduce ? undefined : { scale: [1, 1.08, 1] }}
          transition={reduce ? undefined : { duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        >
          Resgatar!
        </motion.span>
      )}

      <div className="relative">
        {pronta && !reduce && (
          <motion.span
            aria-hidden
            className="absolute inset-[-0.35rem] rounded-k-pill"
            style={{
              background:
                "radial-gradient(circle, hsl(var(--k-yellow-500) / 0.7), transparent 70%)",
            }}
            animate={{ scale: [1, 1.18, 1], opacity: [0.55, 1, 0.55] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
        <div
          className="relative grid h-[4.5rem] w-[4.5rem] place-items-center rounded-k-pill p-1.5"
          style={{
            background: desbloqueada ? `hsl(${cor} / 0.16)` : `hsl(${cor} / 0.10)`,
            boxShadow: desbloqueada
              ? `0 3px 0 hsl(${cor} / 0.45)`
              : `inset 0 0 0 2px hsl(${cor} / 0.38)`,
          }}
        >
          <motion.div
            className="grid h-full w-full place-items-center"
            animate={pronta && !reduce ? { y: [0, -3, 0] } : undefined}
            transition={
              pronta && !reduce
                ? { duration: 1.6, repeat: Infinity, ease: "easeInOut" }
                : undefined
            }
            style={{
              filter: desbloqueada
                ? `drop-shadow(0 3px 5px hsl(${cor} / 0.4))`
                : "drop-shadow(0 2px 3px hsl(var(--k-scrim) / 0.16))",
            }}
          >
            <BadgeStar cor={badge} locked={!desbloqueada} className="h-full w-full" />
          </motion.div>
        </div>
      </div>

      {!desbloqueada && (
        <div className="mt-1.5 w-full" aria-hidden>
          <div className="h-2.5 w-full overflow-hidden rounded-k-pill bg-k-sunken">
            <div
              className="h-full rounded-k-pill"
              style={{ width: `${pct}%`, background: `hsl(${cor})` }}
            />
          </div>
          <p className="mt-0.5 k-caption k-num text-center text-k-ink-muted">
            {progresso}/{meta}
          </p>
        </div>
      )}

      <p
        className={`mt-1.5 px-0.5 text-center k-caption leading-tight ${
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
