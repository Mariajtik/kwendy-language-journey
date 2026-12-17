/**
 * TotemSeparador.tsx
 * Separador visual entre módulos: cerca de madeira com portão
 * fechado e cadeado dourado. O número do próximo módulo aparece
 * sobre o cadeado.
 */

import cercaUrl from "@/assets/separadores/cerca-portao.png";
import { motion, useReducedMotion } from "framer-motion";

type Props = {
  numeroProximoModulo?: number;
  variante?: string;
};

const TotemSeparador = ({ numeroProximoModulo }: Props) => {
  const reduced = useReducedMotion();
  return (
    <div className="my-8 w-full flex justify-center px-2" aria-hidden>
      <motion.div
        className="relative w-full"
        style={{ maxWidth: 420 }}
        animate={reduced ? undefined : { y: [0, -4, 0] }}
        transition={reduced ? undefined : { duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        <img
          src={cercaUrl}
          alt=""
          loading="lazy"
          className="block w-full h-auto object-contain select-none [filter:drop-shadow(0_8px_6px_hsl(var(--k-scrim)/0.35))]"
          draggable={false}
        />
        {/* Número centralizado no cadeado do portão */}
        {numeroProximoModulo !== undefined && (
          <div
            className="absolute flex items-center justify-center pointer-events-none text-k-brown-700 font-black"
            style={{
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
              width: "14%",
              aspectRatio: "1 / 1",
              fontFamily: "Nunito, system-ui, sans-serif",
              fontSize: "clamp(20px, 5.5vw, 34px)",
              lineHeight: 1,
              textShadow:
                "0 2px 0 hsl(var(--k-surface)), 0 0 6px hsl(var(--k-surface) / 0.7)",
            }}
          >
            {numeroProximoModulo}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default TotemSeparador;
