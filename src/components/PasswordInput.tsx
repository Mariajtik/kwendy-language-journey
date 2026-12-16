/**
 * PasswordInput.tsx
 * Reusable password field with show/hide toggle and visual strength meter.
 * Strength: 0 (vazio) | 1 fraca | 2 média | 3 forte
 */

import { useMemo, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface PasswordInputProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  showStrength?: boolean;
  className?: string;
}

export function getPasswordStrength(pwd: string): 0 | 1 | 2 | 3 {
  if (!pwd) return 0;
  let score = 0;
  if (pwd.length >= 6) score++;
  if (pwd.length >= 10) score++;
  const variety =
    (/[a-z]/.test(pwd) ? 1 : 0) +
    (/[A-Z]/.test(pwd) ? 1 : 0) +
    (/[0-9]/.test(pwd) ? 1 : 0) +
    (/[^a-zA-Z0-9]/.test(pwd) ? 1 : 0);
  if (variety >= 3) score++;
  return Math.min(score, 3) as 0 | 1 | 2 | 3;
}

const LABELS = ["", "Fraca", "Média", "Forte"];
const BAR = ["bg-k-sunken", "bg-k-red-500", "bg-k-yellow-500", "bg-k-green-500"];
const TEXT = ["", "text-k-red-700", "text-k-yellow-800", "text-k-green-700"];

const PasswordInput = ({
  value,
  onChange,
  placeholder = "Senha",
  showStrength = true,
  className = "",
}: PasswordInputProps) => {
  const [visible, setVisible] = useState(false);
  const strength = useMemo(() => getPasswordStrength(value), [value]);

  return (
    <div className={`w-full ${className}`}>
      <div className="relative">
        <input
          className="input-duo pr-14"
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
          aria-pressed={visible}
          className="absolute right-0 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-k-sm text-k-ink-muted transition-colors duration-kfast hover:text-k-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
        >
          {visible ? (
            <EyeOff className="h-5 w-5" strokeWidth={2.5} aria-hidden />
          ) : (
            <Eye className="h-5 w-5" strokeWidth={2.5} aria-hidden />
          )}
        </button>
      </div>

      {showStrength && value.length > 0 && (
        <div className="mt-2 flex items-center gap-2">
          <div className="flex flex-1 gap-1">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-k-pill transition-colors duration-kfast motion-reduce:transition-none ${
                  strength >= i ? BAR[strength] : "bg-k-sunken"
                }`}
              />
            ))}
          </div>
          <span className={`k-caption w-14 text-right ${TEXT[strength]}`}>
            {LABELS[strength]}
          </span>
        </div>
      )}
    </div>
  );
};

export default PasswordInput;
