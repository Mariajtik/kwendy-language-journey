/**
 * BadgeStar — 3D achievement badge.
 * Uses the handcrafted badge PNGs in src/assets/missoes/ (one per colour,
 * plus a locked variant). Each PNG is a tight, centred crop of the medal on a
 * shared 88×96 canvas, so every badge aligns the same way in the cards.
 * The name stays for existing call sites.
 */
import type { BadgeCor } from "@/data/conquistas";
import badgeAzul from "@/assets/missoes/badge-azul.png";
import badgeBloqueada from "@/assets/missoes/badge-bloqueada.png";
import badgeBranca from "@/assets/missoes/badge-branca.png";
import badgeLaranja from "@/assets/missoes/badge-laranja.png";
import badgeLaranjaEscuro from "@/assets/missoes/badge-laranja-escuro.png";
import badgeRosa from "@/assets/missoes/badge-rosa.png";
import badgeRoxa from "@/assets/missoes/badge-roxa.png";
import badgeVerde from "@/assets/missoes/badge-verde.png";
import badgeVermelha from "@/assets/missoes/badge-vermelha.png";

interface Props {
  cor?: BadgeCor;
  locked?: boolean;
  className?: string;
}

const BADGES: Record<BadgeCor, string> = {
  vermelha: badgeVermelha,
  laranja: badgeLaranja,
  "laranja-escuro": badgeLaranjaEscuro,
  verde: badgeVerde,
  azul: badgeAzul,
  rosa: badgeRosa,
  roxa: badgeRoxa,
  branca: badgeBranca,
};

const BadgeStar = ({ cor = "vermelha", locked = false, className = "" }: Props) => (
  <img
    src={locked ? badgeBloqueada : BADGES[cor]}
    alt=""
    aria-hidden
    draggable={false}
    className={className}
    style={{ objectFit: "contain" }}
  />
);

export default BadgeStar;
