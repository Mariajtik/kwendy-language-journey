/**
 * DialPrecisao — medidor circular de precisão (0..1) com anel SVG animado.
 * Tokens Kwendi; respeita prefers-reduced-motion.
 */
import { motion, useReducedMotion } from "framer-motion";

export const DialPrecisao = ({ precisao }: { precisao: number }) => {
  const reduce = useReducedMotion() ?? false;
  const p = Math.max(0, Math.min(1, precisao));
  const pct = Math.round(p * 100);
  const r = 46;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - p);

  const excelente = p >= 0.85;
  const cor = excelente ? "hsl(var(--k-green-500))" : "hsl(var(--k-red-600))";
  const contexto = excelente
    ? "Excelente pontaria nas lições!"
    : "Revê os teus erros no caderno";

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative grid h-32 w-32 place-items-center">
        <svg viewBox="0 0 120 120" className="h-32 w-32 -rotate-90" role="img" aria-label={`Precisão ${pct}%`}>
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke="hsl(var(--k-sunken))"
            strokeWidth="10"
          />
          <motion.circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke={cor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={c}
            initial={reduce ? { strokeDashoffset: offset } : { strokeDashoffset: c }}
            animate={{ strokeDashoffset: offset }}
            transition={reduce ? { duration: 0 } : { duration: 1, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <span className="k-h2 k-num text-k-ink">{pct}%</span>
        </div>
      </div>
      <span
        className={
          excelente
            ? "rounded-k-pill bg-k-green-50 px-3 py-1 k-caption font-extrabold text-k-green-700"
            : "rounded-k-pill bg-k-red-50 px-3 py-1 k-caption font-extrabold text-k-red-700"
        }
      >
        {contexto}
      </span>
    </div>
  );
};

export default DialPrecisao;
