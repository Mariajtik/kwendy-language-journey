/**
 * FalaPersonagem — full-body cutout of a character, with a blink frame and a
 * flat speech bubble. Used to give the cast a home on several screens.
 * Tokens only (DESIGN.md): flat surface, no 3D edge, blink respects reduced motion.
 */
import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ARTES_EXTRA, PERSONAGENS, type SlotArteExtra } from "@/components/licao/personagens";
import type { Personagem } from "@/data/licoes/tipos";

type Tamanho = "sm" | "md" | "lg";

const ALTURA: Record<Tamanho, string> = {
  sm: "h-16",
  md: "h-24",
  lg: "h-28",
};

interface Props {
  personagem: Personagem;
  /** Text inside the speech bubble. */
  fala: ReactNode;
  /** Eyebrow above the bubble. Defaults to the character name; pass false to hide. */
  rotulo?: string | false;
  /** Colour class of the eyebrow. Defaults to the warm brown label. */
  corRotulo?: string;
  /** Side where the cutout sits. Default: left. */
  lado?: "esquerda" | "direita";
  tamanho?: Tamanho;
  /** Blink cycle delay, in seconds. */
  blinkDelay?: number;
  /** Optional extra-art slot. Uses the normal cutout while the art does not exist. */
  slotArte?: SlotArteExtra;
  className?: string;
}

const FalaPersonagem = ({
  personagem,
  fala,
  rotulo,
  corRotulo = "text-k-brown-700",
  lado = "esquerda",
  tamanho = "sm",
  blinkDelay = 0.6,
  slotArte,
  className,
}: Props) => {
  const reduce = useReducedMotion() ?? false;
  const info = PERSONAGENS[personagem];
  const extra = slotArte ? ARTES_EXTRA[slotArte] : null;
  const cutout = extra?.cutout ?? info.cutout;
  const cutoutBlink = extra?.cutout ? extra.cutoutBlink : info.cutoutBlink;
  if (!cutout) return null;

  const direita = lado === "direita";
  const etiqueta = rotulo === undefined ? info.nome : rotulo;

  return (
    <div className={cn("flex items-end gap-2.5", direita && "flex-row-reverse", className)}>
      <div className={cn("relative shrink-0 select-none", ALTURA[tamanho])}>
        <img
          src={cutout}
          alt=""
          aria-hidden
          className="block h-full w-auto max-w-none object-contain object-bottom"
          draggable={false}
        />
        {cutoutBlink && !reduce && (
          <motion.img
            src={cutoutBlink}
            alt=""
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-auto max-w-none select-none object-contain object-bottom"
            draggable={false}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0, 1, 1, 0, 0] }}
            transition={{
              duration: 3.6,
              times: [0, 0.92, 0.94, 0.98, 1, 1],
              repeat: Infinity,
              delay: blinkDelay,
              ease: "linear",
            }}
          />
        )}
      </div>

      <div className="relative mb-1 min-w-0 flex-1 rounded-k-lg border border-k-line bg-k-surface px-4 py-3">
        <span
          aria-hidden
          className={cn(
            "absolute bottom-3 h-3.5 w-3.5 rotate-45 border-k-line bg-k-surface",
            direita ? "-right-[7px] border-r border-t" : "-left-[7px] border-b border-l",
          )}
        />
        {etiqueta && (
          <p className={cn("k-caption font-extrabold uppercase tracking-wide", corRotulo)}>
            {etiqueta}
          </p>
        )}
        <span className="mt-0.5 block k-body-sm leading-snug text-k-ink">{fala}</span>
      </div>
    </div>
  );
};

export default FalaPersonagem;
