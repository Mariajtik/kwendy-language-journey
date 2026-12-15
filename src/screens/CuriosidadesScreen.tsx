/**
 * CuriosidadesScreen — museu vivo interativo da cultura angolana.
 */
import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Search } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import CuriosidadeCard from "@/components/CuriosidadeCard";
import CuriosidadeModal from "@/components/CuriosidadeModal";
import {
  CATEGORIAS,
  curiosidades,
  type Categoria,
  type Curiosidade,
} from "@/data/curiosidades";

type Filter = "todas" | Categoria;

const CuriosidadesScreen = () => {
  const reduce = useReducedMotion() ?? false;
  const [filter, setFilter] = useState<Filter>("todas");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Curiosidade | null>(null);

  const chips: { id: Filter; label: string; color: string }[] = useMemo(
    () => [
      { id: "todas", label: "Todas", color: "hsl(var(--k-ink-muted))" },
      ...(Object.entries(CATEGORIAS).map(([id, c]) => ({
        id: id as Filter,
        label: c.label,
        color: `hsl(var(${c.token}))`,
      })) as { id: Filter; label: string; color: string }[]),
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
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      <div className="mx-auto w-full max-w-3xl px-4 pb-32 pt-6 sm:px-5">
        <h1 className="k-h1 leading-tight text-k-ink">
          Curiosidades de Angola
        </h1>
        <p className="k-body-sm mt-1 leading-snug text-k-ink-muted">
          Descubra histórias, símbolos, sabores e tradições que fazem parte da alma angolana.
        </p>

        {/* Search */}
        <div className="relative mt-5">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-k-ink-muted" aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pesquisar curiosidades…"
            aria-label="Pesquisar curiosidades"
            className="min-h-12 w-full rounded-k-pill border border-k-line bg-k-surface py-3 pl-11 pr-4 k-body-sm text-k-ink placeholder:text-k-ink-subtle outline-none transition-colors duration-kfast focus-visible:border-k-blue-700 focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
          />
        </div>

        {/* Filter chips */}
        <div className="-mx-4 mt-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 scrollbar-none sm:-mx-5 sm:px-5">
          {chips.map((chip) => {
            const active = filter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setFilter(chip.id)}
                aria-pressed={active}
                className={`inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-k-pill border-2 px-4 k-caption transition-colors duration-kfast focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 ${
                  active
                    ? "border-k-ink bg-k-ink text-k-paper"
                    : "border-k-line bg-k-surface text-k-ink hover:bg-k-sunken"
                }`}
              >
                <span
                  aria-hidden
                  className="inline-block h-2.5 w-2.5 rounded-k-pill"
                  style={{ background: chip.color }}
                />
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Grid */}
        <motion.div
          layout={!reduce}
          className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <AnimatePresence mode="popLayout">
            {items.map((c) => (
              <CuriosidadeCard key={c.id} item={c} onOpen={() => setOpen(c)} />
            ))}
          </AnimatePresence>
        </motion.div>

        {items.length === 0 && (
          <div className="py-16 text-center text-k-ink-muted">
            <p className="k-body font-extrabold">Nada encontrado.</p>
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
