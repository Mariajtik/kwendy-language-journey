/**
 * Cartão único (sem flip) com as cores da bandeira do país.
 * Mostra o estado (acerto/erro), a resposta correta, a explicação
 * e a curiosidade — tudo coerente numa hierarquia clara.
 * Tokens de tipografia ≥12px, ícones reais, movimento reduzido.
 */
import { motion, useReducedMotion } from "framer-motion";
import { Check, X, MapPin } from "lucide-react";
import type { PaisAfrica } from "@/data/paisesAfrica";

interface Props {
  pais: PaisAfrica;
  acertou: boolean;
  respostaCorreta: string;
  explicacao?: string;
}

const CartaoCuriosidade = ({
  pais,
  acertou,
  respostaCorreta,
  explicacao,
}: Props) => {
  const reduce = useReducedMotion() ?? false;
  const chipBg = acertou ? "hsl(var(--k-green-700) / 0.95)" : "hsl(var(--k-scrim) / 0.45)";

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={reduce ? { duration: 0 } : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full overflow-hidden rounded-k-lg border-2 border-k-line text-k-surface"
      style={{
        background: `linear-gradient(135deg, hsl(${pais.bandeira[0]}), hsl(${pais.bandeira[1]}) 55%, hsl(${pais.bandeira[2]}))`,
        boxShadow: "0 5px 0 hsl(var(--k-scrim) / 0.35)",
      }}
    >
      {/* Camada de contraste — garante leitura mesmo em bandeiras claras (Argélia, CV…) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, hsl(var(--k-scrim) / 0.55) 0%, hsl(var(--k-scrim) / 0.32) 45%, hsl(var(--k-scrim) / 0.55) 100%)",
        }}
      />
      {/* Brilho decorativo */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full blur-2xl"
        style={{ background: "hsl(0 0% 100% / 0.18)" }}
      />

      <div className="relative px-5 py-4" style={{ textShadow: "0 1px 2px hsl(0 0% 0% / 0.55)" }}>
        <div className="flex items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-k-pill px-2.5 py-1 k-caption font-extrabold uppercase tracking-wider text-k-surface"
            style={{ background: chipBg }}
          >
            {acertou ? (
              <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
            ) : (
              <X className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
            )}
            {acertou ? "Acertaste" : "Resposta correta"}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-k-pill border-2 border-k-surface/35 bg-k-scrim/40 px-2 py-1 k-caption font-extrabold tracking-wider text-k-surface">
            <MapPin className="h-3.5 w-3.5" aria-hidden />
            {pais.iso}
          </span>
        </div>

        <p className="k-body mt-2 font-extrabold leading-snug drop-shadow">
          {respostaCorreta}
        </p>

        {explicacao && (
          <div className="mt-3 border-t-2 border-k-surface/25 pt-2">
            <p className="k-overline text-k-surface/90">
              Curiosidade · {pais.nome}
            </p>
            <p className="k-body-sm mt-1 leading-relaxed text-k-surface">
              {explicacao}
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default CartaoCuriosidade;
