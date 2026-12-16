/**
 * PickerSheet — one long list of options, opened from the bottom of the screen.
 * It replaces the small drop-down for lists such as the 220 countries, because
 * a drop-down near the bottom of the screen has to open upward and hides the
 * field. The sheet always opens from the bottom, so the field stays visible.
 * Tokens only; keyboard focus is trapped by Radix and Escape closes the sheet.
 */
import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Check, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type PickerOption = { value: string; label: string; iso?: string };

/** Small ISO-code tile (for example "PT"). No emoji. */
const IsoTile = ({ iso }: { iso: string }) => (
  <span
    className="inline-flex h-6 min-w-8 flex-shrink-0 items-center justify-center rounded-k-sm border border-k-line bg-k-paper px-1 k-overline text-k-ink-muted"
    aria-hidden
  >
    {iso}
  </span>
);

export const PickerSheet = ({
  title,
  placeholder,
  value,
  options,
  onChange,
  searchable = false,
  searchPlaceholder = "Procurar",
  emptyText = "Sem resultados.",
  ariaLabel,
}: {
  title: string;
  placeholder: string;
  value: string;
  options: PickerOption[];
  onChange: (value: string) => void;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyText?: string;
  ariaLabel?: string;
}) => {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");

  const selected = options.find((o) => o.value === value);
  const needle = query.trim().toLowerCase();
  const filtered = needle
    ? options.filter((o) => o.label.toLowerCase().includes(needle))
    : options;

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery("");
      }}
    >
      <DialogPrimitive.Trigger asChild>
        <button
          type="button"
          aria-label={ariaLabel ?? title}
          className={cn(
            "input-duo flex items-center justify-between gap-2 text-left",
            selected ? "text-k-ink" : "text-k-ink-subtle",
          )}
        >
          {selected ? (
            <span className="flex min-w-0 items-center gap-2">
              {selected.iso && <IsoTile iso={selected.iso} />}
              <span className="truncate">{selected.label}</span>
            </span>
          ) : (
            <span className="truncate">{placeholder}</span>
          )}
          <ChevronDown className="h-5 w-5 flex-shrink-0 text-k-ink-muted" aria-hidden />
        </button>
      </DialogPrimitive.Trigger>

      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-k-scrim/60 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] flex-col rounded-t-k-lg border border-k-line bg-k-surface shadow-k-overlay focus:outline-none">
          <div className="flex items-center justify-between gap-3 border-b border-k-line px-5 py-4">
            <DialogPrimitive.Title className="k-h3 text-k-ink">{title}</DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">{title}</DialogPrimitive.Description>
            <DialogPrimitive.Close
              aria-label="Fechar"
              className="grid h-12 w-12 flex-shrink-0 place-items-center rounded-k-md text-k-ink-muted transition-colors duration-kfast hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
            >
              <X className="h-5 w-5" strokeWidth={2.5} aria-hidden />
            </DialogPrimitive.Close>
          </div>

          {searchable && (
            <div className="border-b border-k-line px-4 py-3">
              <input
                className="input-duo"
                type="search"
                autoFocus
                autoComplete="off"
                placeholder={searchPlaceholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
            {filtered.length === 0 ? (
              <p className="k-body-sm p-4 text-center text-k-ink-muted">{emptyText}</p>
            ) : (
              filtered.map((option) => {
                const isSelected = option.value === value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      onChange(option.value);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={cn(
                      "flex min-h-12 w-full items-center justify-between gap-3 rounded-k-sm px-3 py-2 text-left transition-colors duration-kfast",
                      isSelected
                        ? "bg-k-red-50 font-extrabold text-k-red-700"
                        : "text-k-ink hover:bg-k-sunken",
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      {option.iso && <IsoTile iso={option.iso} />}
                      <span className="k-body truncate">{option.label}</span>
                    </span>
                    {isSelected && <Check className="h-5 w-5 flex-shrink-0" strokeWidth={3} aria-hidden />}
                  </button>
                );
              })
            )}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};
