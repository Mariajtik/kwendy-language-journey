/**
 * Cronómetro dramático — 12s por pergunta.
 * Verde → amarelo → vermelho e chama `onTimeout` quando esgota.
 * Usa tokens Kwendi e respeita movimento reduzido.
 */
import { useEffect, useRef, useState } from "react";

interface Props {
  active: boolean;
  durationMs?: number;
  onTimeout: () => void;
  onTick?: (msLeft: number) => void;
}

const Cronometro = ({ active, durationMs = 12000, onTimeout, onTick }: Props) => {
  const [pct, setPct] = useState(100);
  const raf = useRef<number | null>(null);
  const start = useRef<number>(0);
  const disparado = useRef(false);

  useEffect(() => {
    if (!active) {
      setPct(100);
      disparado.current = false;
      if (raf.current) cancelAnimationFrame(raf.current);
      return;
    }
    start.current = performance.now();
    disparado.current = false;
    const step = (now: number) => {
      const elapsed = now - start.current;
      const p = Math.max(0, 1 - elapsed / durationMs);
      setPct(p * 100);
      onTick?.(Math.max(0, durationMs - elapsed));
      if (p <= 0) {
        if (!disparado.current) {
          disparado.current = true;
          onTimeout();
        }
        return;
      }
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [active, durationMs, onTimeout, onTick]);

  const cor =
    pct > 60
      ? "hsl(var(--k-green-500))"
      : pct > 30
        ? "hsl(var(--k-yellow-500))"
        : "hsl(var(--k-red-500))";
  const pulsar = pct < 30 && pct > 0;

  return (
    <div className="h-1.5 w-full overflow-hidden rounded-k-pill bg-k-sunken">
      <div
        className={
          pulsar
            ? "h-full rounded-k-pill animate-pulse motion-reduce:animate-none"
            : "h-full rounded-k-pill"
        }
        style={{
          width: `${pct}%`,
          background: cor,
          transition: "background-color 0.3s",
        }}
      />
    </div>
  );
};
export default Cronometro;
