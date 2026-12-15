/**
 * Toggle — one switch for settings.
 * 48 dp target, 12 px label is supplied by the row, state is not colour-only
 * (role="switch" + aria-checked). Tokens only.
 */
import { cn } from "@/lib/utils";

export const Toggle = ({
  on,
  onChange,
  label,
  disabled = false,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  /** Accessible name, e.g. "Tema escuro". */
  label: string;
  disabled?: boolean;
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    aria-label={label}
    disabled={disabled}
    onClick={() => onChange(!on)}
    className="inline-flex h-12 w-14 shrink-0 items-center justify-center rounded-k-pill focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper disabled:opacity-55"
  >
    <span
      aria-hidden
      className={cn(
        "relative h-7 w-12 rounded-k-pill transition-colors duration-kfast ease-[var(--k-ease-standard)] motion-reduce:transition-none",
        on ? "bg-k-green-500" : "bg-k-sunken",
      )}
    >
      <span
        className={cn(
          "absolute left-0.5 top-0.5 h-6 w-6 rounded-k-pill bg-k-surface shadow-k-rest transition-transform duration-kfast ease-[var(--k-ease-standard)] motion-reduce:transition-none",
          on && "translate-x-5",
        )}
      />
    </span>
  </button>
);

export default Toggle;
