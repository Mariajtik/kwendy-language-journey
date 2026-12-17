/**
 * CuriosidadeModal — modal fullscreen estilo Airbnb/Apple Music.
 */
import { useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { X, Quote } from "lucide-react";
import { CATEGORIAS, type Curiosidade } from "@/data/curiosidades";
import { useMissoes } from "@/hooks/useMissoes";
import { setSaldo, getSaldo } from "@/hooks/useSaldo";
import { cn } from "@/lib/utils";

interface Props {
  item: Curiosidade;
  onClose: () => void;
}

const CuriosidadeModal = ({ item, onClose }: Props) => {
  const reduced = useReducedMotion();
  const cat = CATEGORIAS[item.categoria];
  const color = `hsl(var(${cat.token}))`;
  const tinta = `hsl(var(${cat.tinta}))`;
  const { registrarAcao, desbloquearConquista } = useMissoes();

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  // Conta como "curiosidade lida" (dedupe por id na sessão do utilizador)
  useEffect(() => {
    const sal = getSaldo();
    if (sal.curiosidadesLidas.includes(item.id)) return;
    setSaldo((s) => {
      const lidas = [...s.curiosidadesLidas, item.id];
      return { ...s, curiosidadesLidas: lidas };
    });
    registrarAcao("curiosidade_lida", 1);
    // Conquista cultural: Sábio das Letras (Pensador + Agostinho Neto)
    const lidasAgora = [...getSaldo().curiosidadesLidas];
    const progresso =
      (lidasAgora.includes("pensador") ? 1 : 0) +
      (lidasAgora.includes("agostinho-neto") ? 1 : 0);
    if (progresso > 0) desbloquearConquista("c19", progresso);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.id]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={item.titulo}
      className="fixed inset-0 z-50 bg-k-paper overflow-y-auto"
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.2 }}
    >
      {/* Hero */}
      <motion.div
        layoutId={`cur-hero-${item.id}`}
        className="relative w-full"
        style={{
          height: 320,
          background: `linear-gradient(135deg, ${color} 0%, hsl(var(${cat.token}) / 0.6) 100%)`,
        }}
      >
        {item.imagem && (
          <img
            src={item.imagem}
            alt={item.titulo}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, hsl(var(--k-scrim) / 0.15) 0%, transparent 40%, hsl(var(--k-scrim) / 0.7) 100%)",
          }}
        />

        {/* Close */}
        <button
          onClick={onClose}
          aria-label="Fechar"
          className={cn(
            "absolute top-4 left-4 w-12 h-12 rounded-k-pill flex items-center justify-center text-k-surface bg-k-surface/20 backdrop-blur-md transition-transform active:scale-90 motion-reduce:active:scale-100",
            "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-surface focus-visible:ring-offset-2 focus-visible:ring-offset-k-scrim",
          )}
        >
          <X className="w-5 h-5" strokeWidth={2.5} aria-hidden />
        </button>

        {/* Title block */}
        <div className="absolute bottom-5 left-5 right-5 text-k-surface">
          <span
            className="inline-block px-3 py-1 rounded-k-pill k-overline mb-2"
            style={{ background: color, color: "hsl(var(--k-ink))" }}
          >
            {cat.label}
          </span>
          <h1 className="text-3xl font-extrabold leading-tight drop-shadow-md">
            {item.titulo}
          </h1>
          <p className="k-body-sm font-bold opacity-95 mt-1 drop-shadow">
            {item.subtitulo}
          </p>
        </div>
      </motion.div>

      {/* Content */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reduced ? 0 : 0.15, duration: reduced ? 0 : 0.3 }}
        className="px-6 py-8 max-w-2xl mx-auto pb-24"
      >
        <p className="k-body text-k-ink leading-relaxed font-medium mb-8">
          {item.resumo}
        </p>

        {item.sections.map((s) => (
          <section key={s.heading} className="mb-7">
            <h2
              className="k-overline mb-2"
              style={{ color: tinta }}
            >
              {s.heading}
            </h2>
            <p className="k-body text-k-ink leading-relaxed">
              {s.body}
            </p>
          </section>
        ))}

        {item.destaque && (
          <div
            className="mt-8 p-5 rounded-k-lg flex items-start gap-3"
            style={{
              background: `hsl(var(${cat.token}) / 0.1)`,
              border: `2px solid hsl(var(${cat.token}) / 0.3)`,
            }}
          >
            <Quote
              className="w-5 h-5 flex-shrink-0 mt-0.5"
              style={{ color: tinta }}
              aria-hidden
            />
            <p
              className="k-h3 italic leading-snug"
              style={{ color: tinta }}
            >
              {item.destaque}
            </p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default CuriosidadeModal;
