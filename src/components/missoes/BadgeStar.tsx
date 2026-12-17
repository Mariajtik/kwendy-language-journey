/**
 * BadgeStar — 3D achievement badge.
 * Uses the handcrafted badge PNGs from src/assets/missoes/ (one per colour,
 * plus a locked variant). The name stays for existing call sites.
 */
import type { BadgeCor } from "@/data/conquistas";
import badgeAzul from "@/assets/missoes/badge-azul.png.asset.json";
import badgeBloqueada from "@/assets/missoes/badge-bloqueada.png.asset.json";
import badgeBranca from "@/assets/missoes/badge-branca.png.asset.json";
import badgeLaranja from "@/assets/missoes/badge-laranja.png.asset.json";
import badgeLaranjaEscuro from "@/assets/missoes/badge-laranja-escuro.png.asset.json";
import badgeRosa from "@/assets/missoes/badge-rosa.png.asset.json";
import badgeRoxa from "@/assets/missoes/badge-roxa.png.asset.json";
import badgeVerde from "@/assets/missoes/badge-verde.png.asset.json";
import badgeVermelha from "@/assets/missoes/badge-vermelha.png.asset.json";

interface Props {
  cor?: BadgeCor;
  locked?: boolean;
  className?: string;
}

const BADGES: Record<BadgeCor, string> = {
  vermelha: badgeVermelha.url,
  laranja: badgeLaranja.url,
  "laranja-escuro": badgeLaranjaEscuro.url,
  verde: badgeVerde.url,
  azul: badgeAzul.url,
  rosa: badgeRosa.url,
  roxa: badgeRoxa.url,
  branca: badgeBranca.url,
};

const BadgeStar = ({ cor = "vermelha", locked = false, className = "" }: Props) => (
  <img
    src={locked ? badgeBloqueada.url : BADGES[cor]}
    alt=""
    aria-hidden
    draggable={false}
    className={className}
    style={{ objectFit: "contain" }}
  />
);

export default BadgeStar;
