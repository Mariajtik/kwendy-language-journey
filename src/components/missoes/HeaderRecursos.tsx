/**
 * HeaderRecursos — pílula com XP, Kindeles, baús e streak.
 */
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import KwendiIcon from "@/components/icons/KwendiIcon";

type Tone = "yellow" | "ink" | "brown" | "red";

const TONE: Record<Tone, string> = {
  yellow: "bg-k-yellow-50 text-k-yellow-700",
  ink: "bg-k-sunken text-k-ink",
  brown: "bg-k-brown-50 text-k-brown-700",
  red: "bg-k-red-50 text-k-red-700",
};

interface Props {
  xp: number;
  diamantes: number;
  baus: number;
  streak?: number;
  chamaAcesa?: boolean;
  onStreakClick?: () => void;
}

const Item = ({
  icon,
  value,
  tone,
  onClick,
  ariaLabel,
}: {
  icon: React.ReactNode;
  value: number;
  tone: Tone;
  onClick?: () => void;
  ariaLabel?: string;
}) => {
  const inner = (
    <>
      <span
        className={`grid h-8 w-8 place-items-center rounded-k-pill ${TONE[tone]}`}
        aria-hidden
      >
        {icon}
      </span>
      <span className="k-num text-[0.9375rem] leading-none text-k-ink">{value}</span>
    </>
  );
  if (onClick) {
    return (
      <motion.button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        whileTap={{ scale: 0.94 }}
        className="flex min-h-12 items-center gap-1.5 rounded-k-pill px-1.5 transition-colors duration-kfast hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
      >
        {inner}
      </motion.button>
    );
  }
  return <div className="flex min-h-12 items-center gap-1.5 px-1.5">{inner}</div>;
};

const HeaderRecursos = ({ xp, diamantes, baus, streak = 0, chamaAcesa, onStreakClick }: Props) => {
  const navigate = useNavigate();
  const acesa = chamaAcesa ?? streak > 0;
  return (
    <motion.div
      initial={{ y: -8, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="flex items-center justify-between gap-1 rounded-k-lg border border-k-line bg-k-surface px-2 py-1 shadow-k-rest sm:px-3"
    >
      <Item icon={<KwendiIcon name="raioxp" className="h-5 w-5" />} value={xp} tone="yellow" />
      <Item
        icon={<KwendiIcon name="diamante" className="h-5 w-5" />}
        value={diamantes}
        tone="ink"
        onClick={() => navigate("/loja")}
        ariaLabel="Abrir loja"
      />
      <Item icon={<KwendiIcon name="bau" className="h-5 w-5" />} value={baus} tone="brown" />
      <Item
        icon={<KwendiIcon name={acesa ? "chamaAcesa" : "chamaApagada"} className="h-5 w-5" />}
        value={streak}
        tone="red"
        onClick={onStreakClick}
        ariaLabel="Ver sequência"
      />
    </motion.div>
  );
};

export default HeaderRecursos;
