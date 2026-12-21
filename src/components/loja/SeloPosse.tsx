/**
 * SeloPosse — selo neutro da Loja para itens já na mochila ("Tens: N")
 * ou desbloqueados. Tokens apenas (DESIGN.md).
 */
import type { ReactNode } from "react";

const SeloPosse = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex items-center rounded-k-pill border border-k-line bg-k-sunken px-2 py-0.5 k-caption font-extrabold text-k-ink-muted">
    {children}
  </span>
);

export default SeloPosse;
