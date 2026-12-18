/**
 * KwendiIcon — ícones oficiais do Kwendi (fornecidos pelo design).
 * Cada SVG é importado como URL (Vite) e renderizado via <img>,
 * preservando as cores originais do desenho.
 */
import agostinhoNeto from "@/assets/icons/agostinho_neto.svg";
import aspas from "@/assets/icons/aspas.svg";
import bau from "@/assets/icons/bau.svg";
import bussola from "@/assets/icons/bussola.svg";
import caderno from "@/assets/icons/caderno.svg";
import calendario from "@/assets/icons/calendario.svg";
import chamaAcesa from "@/assets/icons/chama_acesa.svg";
import chamaApagada from "@/assets/icons/chama_apagada.svg";
import coracao from "@/assets/icons/coracao.svg";
import coroa from "@/assets/icons/coroa.svg";
import diamante from "@/assets/icons/diamante.svg";
import dicionario from "@/assets/icons/dicionario.svg";
import elo from "@/assets/icons/elo.svg";
import estrela from "@/assets/icons/estrela.svg";
import fones from "@/assets/icons/fones.svg";
import globo from "@/assets/icons/globo.svg";
import home from "@/assets/icons/home.svg";
import imbondeiro from "@/assets/icons/imbondeiro.svg";
import kalandula from "@/assets/icons/kalandula.svg";
import letras from "@/assets/icons/letras.svg";
import lingua from "@/assets/icons/lingua.svg";
import livro from "@/assets/icons/livro.svg";
import lupa from "@/assets/icons/lupa.svg";
import maiombe from "@/assets/icons/maiombe.svg";
import maisop from "@/assets/icons/maisop.svg";
import mapa from "@/assets/icons/mapa.svg";
import mascara from "@/assets/icons/mascara.svg";
import microfone from "@/assets/icons/microfone.svg";
import mufete from "@/assets/icons/mufete.svg";
import mussivi from "@/assets/icons/mussivi.svg";
import nontombi from "@/assets/icons/nontombi.svg";
import nzinga from "@/assets/icons/nzinga.svg";
import palanca from "@/assets/icons/palanca.svg";
import pecas from "@/assets/icons/pecas.svg";
import pensador from "@/assets/icons/pensador.svg";
import pergaminho from "@/assets/icons/pergaminho.svg";
import perfilComCoroa from "@/assets/icons/perfilcomcoroa.svg";
import perfilSemCoroa from "@/assets/icons/perfilsemcoroa.svg";
import raioxp from "@/assets/icons/raioxp.svg";
import relogio from "@/assets/icons/relogio.svg";
import som from "@/assets/icons/som.svg";
import tambor from "@/assets/icons/tambor.svg";
import tundavala from "@/assets/icons/tundavala.svg";
import umbundu from "@/assets/icons/umbundu.svg";
import welwitschia from "@/assets/icons/welwitschia.svg";

export const kwendiIcons = {
  agostinhoNeto,
  aspas,
  bau,
  bussola,
  caderno,
  calendario,
  chamaAcesa,
  chamaApagada,
  coracao,
  coroa,
  diamante,
  dicionario,
  elo,
  estrela,
  fones,
  globo,
  home,
  imbondeiro,
  kalandula,
  letras,
  lingua,
  livro,
  lupa,
  maiombe,
  maisop,
  mapa,
  mascara,
  microfone,
  mufete,
  mussivi,
  nontombi,
  nzinga,
  palanca,
  pecas,
  pensador,
  pergaminho,
  perfilComCoroa,
  perfilSemCoroa,
  raioxp,
  relogio,
  som,
  tambor,
  tundavala,
  umbundu,
  welwitschia,
} as const;

export type KwendiIconName = keyof typeof kwendiIcons;

interface Props {
  name: KwendiIconName;
  className?: string;
  alt?: string;
  style?: React.CSSProperties;
}

const KwendiIcon = ({ name, className = "", alt = "", style }: Props) => (
  <img
    src={kwendiIcons[name]}
    alt={alt}
    aria-hidden={alt ? undefined : true}
    draggable={false}
    className={className}
    style={{ display: "inline-block", objectFit: "contain", ...style }}
  />
);

export default KwendiIcon;
