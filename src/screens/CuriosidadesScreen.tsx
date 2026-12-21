/**
 * CuriosidadesScreen — museu vivo interativo da cultura angolana.
 */
import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import BottomNav from "@/components/BottomNav";
import KwendiIcon from "@/components/icons/KwendiIcon";
import CuriosidadeCard from "@/components/CuriosidadeCard";
import CuriosidadeModal from "@/components/CuriosidadeModal";
import FalaPersonagem from "@/components/personagens/FalaPersonagem";
import {
  CATEGORIAS,
  curiosidades,
  type Categoria,
  type Curiosidade,
} from "@/data/curiosidades";
import { cn } from "@/lib/utils";

type Filter = "todas" | Categoria;

const CuriosidadesScreen = () => {
  const reduced = useReducedMotion();
  const [filter, setFilter] = useState<Filter>("todas");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Curiosidade | null>(null);

  const chips: { id: Filter; label: string; color: string; tinta: string; sobre: string }[] = useMemo(
    () => [
      {
        id: "todas",
        label: "Todas",
        color: "hsl(var(--k-ink-muted))",
        tinta: "hsl(var(--k-ink-muted))",
        sobre: "hsl(var(--k-surface))",
      },
      ...(Object.entries(CATEGORIAS).map(([id, c]) => ({
        id: id as Filter,
        label: c.label,
        color: `hsl(var(${c.token}))`,
        tinta: `hsl(var(${c.tinta}))`,
        sobre: "hsl(var(--k-ink))",
      })) as { id: Filter; label: string; color: string; tinta: string; sobre: string }[]),
    ],
    [],
  );

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return curiosidades.filter((c) => {
      if (filter !== "todas" && c.categoria !== filter) return false;
      if (!q) return true;
      return (
        c.titulo.toLowerCase().includes(q) ||
        c.subtitulo.toLowerCase().includes(q) ||
        c.resumo.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  return (
    <motion.div
      className="app-shell app-shell--wide k-paper-grain relative"
      style={{ minHeight: "100dvh" }}
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduced ? 0 : 0.3 }}
    >
      <div className="mx-auto w-full max-w-6xl px-5 pt-8 pb-32">
        <h1 className="text-3xl font-extrabold text-k-ink leading-tight">
          Curiosidades de Angola
        </h1>
        <p className="k-body-sm text-k-ink-muted mt-1 leading-snug">
          Descubra histórias, símbolos, sabores e tradições que fazem parte da alma angolana.
        </p>

        {/* Hossy — guia das províncias */}
        <div className="mt-5">
          <FalaPersonagem
            personagem="hossy"
            slotArte="hossy-mapa"
            corRotulo="text-k-green-800"
            tamanho="md"
            fala={
              <>
                <span className="block font-extrabold text-k-ink">
                  Angola tem 21 províncias. Vamos ver a tua terra?
                </span>
                <span className="mt-0.5 block k-caption text-k-ink-muted">
                  Escolhe uma curiosidade e eu conto-te o que se passa por lá.
                </span>
              </>
            }
          />
        </div>

        {/* Search */}
        <div className="relative mt-5">
          <KwendiIcon name="lupa" className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pesquisar curiosidades…"
            aria-label="Pesquisar curiosidades"
            className="w-full min-h-12 pl-11 pr-4 rounded-k-pill bg-k-surface border-2 border-k-line k-body-sm text-k-ink placeholder:text-k-ink-subtle outline-none focus:border-k-red-500 focus-visible:ring-[3px] focus-visible:ring-k-blue-700 transition-colors"
          />
        </div>

        {/* Filter chips */}
        <div className="flex items-center gap-2 overflow-x-auto mt-4 -mx-5 px-5 pb-1 scrollbar-none">
          {chips.map((chip) => {
            const active = filter === chip.id;
            return (
              <button
                key={chip.id}
                onClick={() => setFilter(chip.id)}
                aria-pressed={active}
                className={cn(
                  "relative min-h-12 px-4 rounded-k-pill k-caption font-extrabold whitespace-nowrap transition-colors border-2",
                  "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper",
                )}
                style={{
                  color: active ? chip.sobre : chip.tinta,
                  background: active ? chip.color : "hsl(var(--k-surface))",
                  borderColor: chip.color,
                }}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Grid */}
        <motion.div
          layout
          className="grid gap-4 mt-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {items.map((c) => (
              <CuriosidadeCard key={c.id} item={c} onOpen={() => setOpen(c)} />
            ))}
          </AnimatePresence>
        </motion.div>

        {items.length === 0 && (
          <div className="text-center py-16 text-k-ink-muted">
            <p className="font-bold text-k-ink">Nada encontrado.</p>
            <p className="k-body-sm mt-1">Tenta outra palavra ou categoria.</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {open && (
          <CuriosidadeModal item={open} onClose={() => setOpen(null)} />
        )}
      </AnimatePresence>

      <BottomNav active="curious" />
    </motion.div>
  );
};

export default CuriosidadesScreen;
