/**
 * CuriosidadeModal — modal fullscreen estilo Airbnb/Apple Music.
 */
import { useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { X, Quote } from "lucide-react";
import { CATEGORIAS, type Curiosidade } from "@/data/curiosidades";
import { useMissoes } from "@/hooks/useMissoes";
import { setSaldo, getSaldo } from "@/hooks/useSaldo";

interface Props {
  item: Curiosidade;
  onClose: () => void;
}

const CuriosidadeModal = ({ item, onClose }: Props) => {
  const reduce = useReducedMotion() ?? false;
  const cat = CATEGORIAS[item.categoria];
  const color = `hsl(var(${cat.token}))`;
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
      className="fixed inset-0 z-50 overflow-y-auto bg-k-paper"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      {/* Hero */}
      <motion.div
        layoutId={reduce ? undefined : `cur-hero-${item.id}`}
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
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, hsl(var(--k-scrim) / 0.2) 0%, transparent 40%, hsl(var(--k-scrim) / 0.75) 100%)",
          }}
        />

        {/* Close */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute left-4 top-4 grid h-12 w-12 place-items-center rounded-k-pill bg-k-scrim/35 text-k-surface backdrop-blur transition-colors hover:bg-k-scrim/50 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-surface"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>

        {/* Title block */}
        <div className="absolute bottom-5 left-5 right-5 text-k-surface">
          <span className="mb-2 inline-flex items-center gap-1.5 rounded-k-pill bg-k-surface px-3 py-1.5 k-overline text-k-ink">
            <span aria-hidden className="inline-block h-2.5 w-2.5 rounded-k-pill" style={{ background: color }} />
            {cat.label}
          </span>
          <h1 className="k-h1 leading-tight">
            {item.titulo}
          </h1>
          <p className="k-body-sm mt-1 text-k-surface/95">
            {item.subtitulo}
          </p>
        </div>
      </motion.div>

      {/* Content */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reduce ? 0 : 0.12, duration: reduce ? 0 : 0.3 }}
        className="mx-auto max-w-2xl px-4 pb-24 pt-8 sm:px-6"
      >
        <p className="k-body mb-8 leading-relaxed text-k-ink">
          {item.resumo}
        </p>

        {item.sections.map((s) => (
          <section key={s.heading} className="mb-7">
            <h2 className="k-overline mb-2 flex items-center gap-2 text-k-ink-muted">
              <span aria-hidden className="inline-block h-2.5 w-2.5 rounded-k-pill" style={{ background: color }} />
              {s.heading}
            </h2>
            <p className="k-body leading-relaxed text-k-ink">
              {s.body}
            </p>
          </section>
        ))}

        {item.destaque && (
          <div className="mt-8 flex items-start gap-3 rounded-k-lg border border-k-line bg-k-brown-50 p-5">
            <Quote className="mt-0.5 h-5 w-5 flex-shrink-0 text-k-brown-700" aria-hidden />
            <p className="k-body font-extrabold italic leading-snug text-k-ink">
              {item.destaque}
            </p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default CuriosidadeModal;
