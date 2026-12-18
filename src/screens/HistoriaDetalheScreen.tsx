/**
 * HistoriaDetalheScreen.tsx — capa e sinopse de uma história antes da leitura.
 * Tokens Kwendi, ícones reais e alvos de 48 dp.
 */
import { motion, useReducedMotion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import KwendiIcon from "@/components/icons/KwendiIcon";
import { getHistoria } from "@/data/historias";

const HistoriaDetalheScreen = () => {
  const { id = "" } = useParams();
  const nav = useNavigate();
  const reduce = useReducedMotion() ?? false;
  const h = getHistoria(id);

  if (!h) {
    return (
      <div className="app-shell app-shell--reading k-paper-grain p-8">
        <p className="k-body text-k-ink">História não encontrada.</p>
        <button
          onClick={() => nav("/historias")}
          className="mt-4 inline-flex min-h-12 items-center k-body-sm font-extrabold text-k-blue-700 underline underline-offset-2 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
        >
          Voltar
        </button>
      </div>
    );
  }

  const fadeUp = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { type: "spring" as const, stiffness: 260, damping: 24, delay },
        };

  return (
    <motion.div
      className="app-shell app-shell--reading k-paper-grain relative"
      style={{ minHeight: "100dvh" }}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.3 }}
    >
      <div
        className="relative h-72 w-full overflow-hidden"
        style={{ background: `linear-gradient(135deg, hsl(${h.cor}), hsl(${h.corEscura}))` }}
      >
        {h.imagem && (
          <motion.img
            src={h.imagem}
            alt={h.titulo}
            className="absolute inset-0 h-full w-full object-cover opacity-90"
            initial={reduce ? false : { scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={reduce ? { duration: 0 } : { duration: 0.7, ease: [0.2, 0, 0, 1] }}
          />
        )}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, hsl(var(--k-paper)) 0%, hsl(var(--k-paper) / 0.3) 45%, transparent 100%)",
          }}
        />
        <motion.button
          type="button"
          onClick={() => nav("/historias")}
          whileTap={reduce ? undefined : { scale: 0.92 }}
          className="absolute left-4 top-4 grid h-12 w-12 place-items-center rounded-k-pill border-2 border-k-surface/30 bg-k-scrim/50 text-k-surface backdrop-blur transition-colors hover:bg-k-scrim/70 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-surface"
          aria-label="Voltar"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={2.5} aria-hidden />
        </motion.button>
      </div>

      <div className="relative -mt-8 px-6 pb-32">
        <motion.div {...fadeUp(0.05)}>
          <h1 className="k-h1 leading-tight text-k-ink">{h.titulo}</h1>
          <p className="k-body-sm mt-1 text-k-ink-muted">{h.subtitulo}</p>
        </motion.div>

        <motion.div className="mt-4 flex flex-wrap gap-2" {...fadeUp(0.12)}>
          <Chip icon={<KwendiIcon name="mapa" className="h-3.5 w-3.5" />} text={h.regiao} />
          <Chip icon={<KwendiIcon name="calendario" className="h-3.5 w-3.5" />} text={h.epoca} />
          <Chip icon={<KwendiIcon name="relogio" className="h-3.5 w-3.5" />} text={`${h.duracaoMin} min`} />
          <Chip icon={<KwendiIcon name="estrela" className="h-3.5 w-3.5" />} text={h.nivel} />
        </motion.div>

        <motion.div
          className="mt-6 rounded-k-lg border-2 border-k-line bg-k-surface p-4 shadow-[0_3px_0_hsl(var(--k-line))]"
          {...fadeUp(0.18)}
        >
          <p className="k-body-sm leading-relaxed text-k-ink">{h.sinopse}</p>
        </motion.div>

        <motion.div
          className="mt-4 rounded-k-lg border-2 border-dashed border-k-line p-4"
          {...fadeUp(0.24)}
        >
          <p className="k-overline mb-1 text-k-ink-subtle">Recompensa</p>
          <p className="k-body-sm text-k-ink-muted">
            +{h.recompensa.xp} XP &middot; +{h.recompensa.diamantes} diamantes ao concluir.
          </p>
        </motion.div>

        <motion.button
          type="button"
          onClick={() => nav(`/historias/${h.id}/ler`)}
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            reduce
              ? { duration: 0 }
              : { type: "spring", stiffness: 260, damping: 24, delay: 0.3 }
          }
          whileHover={
            reduce ? undefined : { y: -2, boxShadow: `0 7px 0 hsl(${h.corEscura})` }
          }
          whileTap={
            reduce ? undefined : { y: 5, boxShadow: `0 0 0 hsl(${h.corEscura})` }
          }
          className="mt-8 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-k-md px-6 py-4 text-base font-extrabold text-k-surface focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper motion-reduce:transition-none"
          style={{
            background: `hsl(${h.cor})`,
            boxShadow: `0 5px 0 hsl(${h.corEscura})`,
          }}
        >
          <KwendiIcon name="livro" className="h-5 w-5" /> Começar a ler
        </motion.button>

        {h.referencia && (
          <p className="k-caption mt-4 italic leading-relaxed text-k-ink-muted">
            {h.referencia}
          </p>
        )}
      </div>
    </motion.div>
  );
};

const Chip = ({ icon, text }: { icon: React.ReactNode; text: string }) => (
  <span className="inline-flex min-h-8 items-center gap-1.5 rounded-k-pill border-2 border-k-line bg-k-surface px-2.5 py-1 k-caption font-bold text-k-ink-muted">
    {icon}
    {text}
  </span>
);

export default HistoriaDetalheScreen;
