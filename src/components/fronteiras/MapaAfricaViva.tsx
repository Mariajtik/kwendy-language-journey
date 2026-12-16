/**
 * Mini-mapa vivo de África usado no jogo Para Além de Fronteiras.
 * - Estado "perguntar": mapa completo, sem marcador.
 * - Estado "revelar":  faz zoom + centra o país. O marcador surge
 *   1 s depois da resposta marcada e desaparece automaticamente,
 *   ajudando o utilizador a localizar o país exato.
 * Tokens Kwendi, ícone real (MapPin) e movimento reduzido.
 */
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import africaAsset from "@/assets/africa-bandeiras-hd.jpg.asset.json";
import type { PaisAfrica } from "@/data/paisesAfrica";

interface Props {
  pais: PaisAfrica;
  revelar: boolean;
  height?: number;
}

const MapaAfricaViva = ({ pais, revelar, height = 200 }: Props) => {
  const reduce = useReducedMotion() ?? false;
  const [mostrarMarcador, setMostrarMarcador] = useState(false);

  // Marcador surge 1 s após marcar a resposta e desaparece depois de 2 s,
  // ou imediatamente quando muda de pergunta.
  useEffect(() => {
    if (!revelar) {
      setMostrarMarcador(false);
      return;
    }
    const entrar = setTimeout(() => setMostrarMarcador(true), 1000);
    const sair = setTimeout(() => setMostrarMarcador(false), 3000);
    return () => {
      clearTimeout(entrar);
      clearTimeout(sair);
    };
  }, [revelar]);

  // Zoom centra-se no país usando transform-origin dinâmica, o que
  // mantém o país sempre dentro do enquadramento sem cortes nas bordas.
  // Com movimento reduzido, não amplia.
  const zoom = revelar && !reduce ? 2.1 : 1;
  const originX = `${pais.x * 100}%`;
  const originY = `${pais.y * 100}%`;

  return (
    <div
      className="relative w-full overflow-hidden rounded-k-lg border-2 border-k-line bg-k-sunken"
      style={{ height }}
    >
      <motion.div
        className="absolute inset-0"
        animate={{ scale: zoom, filter: revelar ? "saturate(1.15)" : "saturate(1)" }}
        transition={reduce ? { duration: 0 } : { duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: `${originX} ${originY}`, willChange: "transform" }}
      >
        <img
          src={africaAsset.url}
          alt="Mapa de África"
          className="h-full w-full select-none object-contain pointer-events-none"
          draggable={false}
          style={{ imageRendering: "auto" }}
        />

        {/* Alfinete posicionado sobre o país */}
        <div
          className="absolute"
          style={{
            left: `${pais.x * 100}%`,
            top: `${pais.y * 100}%`,
            transform: "translate(-50%, -100%)",
          }}
        >
          <AnimatePresence>
            {mostrarMarcador && (
              <motion.div
                key="pulse"
                initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                animate={reduce ? { opacity: 1 } : { scale: [1, 1.35, 1], opacity: [0.9, 0.4, 0.9] }}
                exit={reduce ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
                transition={reduce ? { duration: 0 } : { duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                className="h-4 w-4 rounded-full"
                style={{
                  background: `hsl(${pais.bandeira[1]})`,
                  boxShadow: `0 0 0 3px hsl(var(--k-surface)), 0 0 0 6px hsl(${pais.bandeira[1]} / 0.35)`,
                }}
              />
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Etiqueta do país no canto */}
      <AnimatePresence>
        {revelar && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={reduce ? { duration: 0 } : { delay: 0.6 }}
            className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-k-pill border-2 border-k-line bg-k-surface/95 px-2.5 py-1 k-caption font-extrabold text-k-ink shadow-k-rest"
          >
            <MapPin className="h-3.5 w-3.5 text-k-red-700" aria-hidden />
            {pais.nome}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MapaAfricaViva;
