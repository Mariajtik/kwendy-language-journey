/**
 * FeaturesScreen.tsx
 * -------------------
 * Onboarding: what the app offers, and who the learner meets.
 *
 * Structure (one real product moment, not a mockup):
 *   1. Primeira palavra — "Kalunga! / Bom dia!" with pronunciation audio and one learning promise.
 *   2. Descobre Angola — a miniature card of "O Jacaré Bangão" (Caxito, Bengo).
 *   3. As tuas ferramentas — Dicionário Vivo (live word + save), Gemas & Missões, Modo Furtivo.
 *   4. Conhece a família Kwendi — swipe rail on phones, composed cast board on desktop.
 *
 * Visual rule (DESIGN.md): strong 3D depth only on main destinations and actions;
 * supporting info sits on flat surfaces with no lower edge; metadata stays plain.
 */

import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, BookOpen, Check, Plus, Volume2, X } from "lucide-react";
import KwendiIcon, { type KwendiIconName } from "@/components/icons/KwendiIcon";
import { setFlag } from "@/lib/backend/prefsFlags";
import RouteSeo from "@/components/seo/RouteSeo";
import { Button } from "@/components/kwendi/Button";
import CardPalette from "@/components/kwendi/CardPalette";
import { cn } from "@/lib/utils";
import { falarKwendi } from "@/lib/kwendiVoice";
import { useAuth } from "@/contexts/AuthContext";
import { DICIONARIO } from "@/data/dicionario";
import { getHistoria } from "@/data/historias";

import kwendiImg from "@/assets/characters/kwendi.jpg.asset.json";
import suzanaImg from "@/assets/characters/suzana.jpg.asset.json";
import kiameImg from "@/assets/characters/kiame.jpg.asset.json";
import otchaliImg from "@/assets/characters/otchali.jpg.asset.json";
import hossyImg from "@/assets/characters/hossy.jpg.asset.json";
import yellenImg from "@/assets/characters/yellen.jpg.asset.json";
import kekeHanImg from "@/assets/characters/keke-han.jpg.asset.json";

/** Palavra real do dicionário para o exemplo prático. */
const PALAVRA_DIC =
  DICIONARIO.find((e) => e.id === "d102") ?? {
    id: "d102",
    pt: "água",
    umbundu: "ovava",
    categoria: "natureza" as const,
  };

const capitalizar = (texto: string) =>
  texto.charAt(0).toUpperCase() + texto.slice(1);

/** Guardadas no Caderno (mesma chave do Dicionário Vivo). */
const FAV_KEY = "kwendi.caderno.guardadas";
const LEGACY_FAV_KEY = "kwendi.dicionario.favoritos";

function lerGuardadas(): string[] {
  try {
    const atual = localStorage.getItem(FAV_KEY);
    if (atual) return JSON.parse(atual) as string[];
    const legacy = localStorage.getItem(LEGACY_FAV_KEY);
    if (legacy) return JSON.parse(legacy) as string[];
    return [];
  } catch {
    return [];
  }
}

function gravarGuardadas(ids: string[]) {
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(ids));
    localStorage.removeItem(LEGACY_FAV_KEY);
  } catch {
    /* sem armazenamento */
  }
}

const HISTORIA_DESTAQUE = getHistoria("jacare-bangao");

type Character = {
  name: string;
  img: string;
  papel: string;
  /** Role symbol shown on the card (desktop board only). */
  pista: string;
  pistaIcone: KwendiIconName;
  corPista: string;
  /** Posição no tabuleiro de elenco em ecrãs largos (grelha de 6 colunas). */
  posicao: string;
  saudacao: string;
  traducao: string;
  detalhe: string;
  destino: string;
  anel: string;
  selo: string;
};

const CHARACTERS: Character[] = [
  {
    name: "Kwendi",
    img: kwendiImg.url,
    papel: "Guia da viagem",
    pista: "Guia",
    pistaIcone: "chamaAcesa",
    corPista: "text-k-red-700",
    posicao: "lg:col-start-3 lg:col-span-2",
    saudacao: "Kalunga! Vem comigo, vamos aprender Umbundu.",
    traducao: "Bom dia! Vem comigo.",
    detalhe:
      "«Kalunga» quer dizer «mar» em Umbundu — e é também a primeira palavra que vais dizer.",
    destino: "Lição 1 · A tua primeira palavra",
    anel: "border-k-red-500 bg-k-red-50",
    selo: "bg-k-red-600 text-k-surface",
  },
  {
    name: "Avó Suzana",
    img: suzanaImg.url,
    papel: "Guardiã dos provérbios",
    pista: "Provérbios",
    pistaIcone: "aspas",
    corPista: "text-k-brown-700",
    posicao: "lg:col-start-1 lg:col-span-2",
    saudacao: "Kalunga, meu filho! Trago histórias dos mais velhos.",
    traducao: "Bom dia!",
    detalhe:
      "Os provérbios Ovimbundu passam de avó para neto no planalto central, entre o Huambo e Benguela.",
    destino: "Módulo 13 · Provérbios e sabedoria Ovimbundu",
    anel: "border-k-brown bg-k-brown-50",
    selo: "border border-k-brown/40 bg-k-brown-50 text-k-brown-700",
  },
  {
    name: "Kiame",
    img: kiameImg.url,
    papel: "Contadora de histórias",
    pista: "Histórias",
    pistaIcone: "livro",
    corPista: "text-k-yellow-700",
    posicao: "lg:col-start-5 lg:col-span-2",
    saudacao: "Wakolapo? Senta, que eu conto uma história.",
    traducao: "Como estás?",
    detalhe:
      "As histórias angolanas vivem da tradição oral: contam-se em voz alta, de boca em boca, há gerações.",
    destino: "Histórias · A Kianda, Rainha dos Mares",
    anel: "border-k-yellow-500 bg-k-yellow-50",
    selo: "bg-k-yellow-500 text-k-yellow-800",
  },
  {
    name: "Otchali",
    img: otchaliImg.url,
    papel: "Amiga das conversas",
    pista: "Conversas",
    pistaIcone: "lingua",
    corPista: "text-k-blue-700",
    posicao: "lg:col-start-1 lg:col-span-2",
    saudacao: "Ame Otchali. Ove wakolapo?",
    traducao: "Eu sou a Otchali. E tu, como estás?",
    detalhe:
      "Em Umbundu, «Wakolapo?» é «Como estás?». É a pergunta que abre qualquer conversa.",
    destino: "Lição 1 · Diálogo com a Otchali",
    anel: "border-k-blue-500 bg-k-blue-50",
    selo: "bg-k-blue-500 text-k-blue-700",
  },
  {
    name: "Hossy",
    img: hossyImg.url,
    papel: "Exploradora das províncias",
    pista: "Províncias",
    pistaIcone: "mapa",
    corPista: "text-k-green-800",
    posicao: "lg:col-start-3 lg:col-span-2",
    saudacao: "Wakolapo? Vamos ver a tua terra.",
    traducao: "Como estás?",
    detalhe:
      "Angola tem 21 províncias. Hossy conhece uma história em cada uma — começando pelo Bengo.",
    destino: "Histórias · O Jacaré Bangão, lenda do Bengo",
    anel: "border-k-green-500 bg-k-green-50",
    selo: "bg-k-green-500 text-k-green-800",
  },
  {
    name: "Yellen",
    img: yellenImg.url,
    papel: "Voz da música e das festas",
    pista: "Música",
    pistaIcone: "tambor",
    corPista: "text-k-red-700",
    posicao: "lg:col-start-5 lg:col-span-2",
    saudacao: "Kalunga! Hoje há festa e música.",
    traducao: "Bom dia!",
    detalhe:
      "A kissange é o «piano de dedos» angolano: lâminas de metal presas a uma tábua de madeira.",
    destino: "Para Além de Fronteiras · Músicas tradicionais",
    anel: "border-k-red-500 bg-k-red-50",
    selo: "bg-k-red-600 text-k-surface",
  },
  {
    name: "Keke & Han",
    img: kekeHanImg.url,
    papel: "Companheiros de aventura",
    pista: "Aventura",
    pistaIcone: "coracao",
    corPista: "text-k-purple-700",
    posicao: "lg:col-start-3 lg:col-span-2",
    saudacao: "Ndapandula calwa! Contigo a viagem é melhor.",
    traducao: "Muito obrigado!",
    detalhe:
      "«Ndapandula» quer dizer «obrigado». Em Umbundu, agradecer também é criar amizade.",
    destino: "Módulo 1 · Diálogos da rua e do mercado",
    anel: "border-k-purple-500 bg-k-surface",
    selo: "bg-k-purple-500 text-k-ink",
  },
];

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper";

const FeaturesScreen = () => {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion() ?? false;
  const { user, isStealth, stealthValido } = useAuth();
  const temAcesso = !!user && (!isStealth || stealthValido);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [historiaAberta, setHistoriaAberta] = useState(false);
  const [palavraGuardada, setPalavraGuardada] = useState<boolean>(() =>
    lerGuardadas().includes(PALAVRA_DIC.id),
  );
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const historiaCloseRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const handleContinue = () => {
    setFlag("kwendi_seen_features");
    navigate("/welcome", { replace: true });
  };

  const ouvir = (texto: string) => {
    void falarKwendi(texto, { contexto: "vocab" });
  };

  const toggleGuardarPalavra = () => {
    const atual = lerGuardadas();
    const jaTem = atual.includes(PALAVRA_DIC.id);
    const proximo = jaTem
      ? atual.filter((id) => id !== PALAVRA_DIC.id)
      : [...atual, PALAVRA_DIC.id];
    gravarGuardadas(proximo);
    setPalavraGuardada(!jaTem);
  };

  const openCharacter = (character: Character) => {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setHistoriaAberta(false);
    setSelectedCharacter(character);
  };

  const abrirHistoria = () => {
    if (!HISTORIA_DESTAQUE) return;
    if (temAcesso) {
      navigate(`/historias/${HISTORIA_DESTAQUE.id}`);
      return;
    }
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSelectedCharacter(null);
    setHistoriaAberta(true);
  };

  // Um só gestor de foco/scroll para os dois diálogos (personagem e história).
  useEffect(() => {
    if (!selectedCharacter && !historiaAberta) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const refFoco = historiaAberta ? historiaCloseRef : closeButtonRef;
    const focusFrame = window.requestAnimationFrame(() => refFoco.current?.focus());
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedCharacter(null);
        setHistoriaAberta(false);
      }
      if (event.key === "Tab") {
        event.preventDefault();
        refFoco.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      window.requestAnimationFrame(() => previousFocusRef.current?.focus());
    };
  }, [selectedCharacter, historiaAberta]);

  return (
    <>
      <RouteSeo
        title="Funcionalidades do Kwendi — Umbundu e cultura angolana"
        description="Descobre as lições de Umbundu, as personagens e as histórias culturais angolanas do Kwendi."
        path="/features"
      />

      <motion.div
        className="k-paper-grain app-shell relative flex min-h-[100dvh] flex-col"
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.3 }}
      >
        {/* ---- Header ---- */}
        <header className="sticky top-0 z-20 border-b border-k-line bg-k-paper/95 backdrop-blur">
          <div className="mx-auto flex max-w-3xl items-start gap-3 px-4 pt-3 pb-4 sm:px-5 lg:max-w-5xl">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Voltar"
              className={cn(
                "mt-0.5 grid h-12 w-12 flex-shrink-0 place-items-center rounded-k-md border border-k-line bg-k-surface text-k-ink transition-colors duration-kfast hover:bg-k-sunken",
                FOCUS_RING,
              )}
            >
              <ArrowLeft className="h-5 w-5" strokeWidth={2.5} aria-hidden />
            </button>
            <div className="min-w-0 flex-1">
              <p className="k-overline text-k-red-700">Bem-vindo ao Kwendi</p>
              <h1 className="k-h1 mt-1 text-balance text-k-ink">Aprende Umbundu</h1>
              <p className="k-body-sm mt-1.5 text-k-ink-muted">
                Uma palavra, uma história, todos os dias.
              </p>
            </div>
          </div>
        </header>

        {/* ---- Content ---- */}
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-5 pb-40 sm:px-5 lg:max-w-5xl">
          <div className="flex flex-col gap-6 lg:gap-8">
            {/* ---- 1. Primeira palavra: one real lesson moment ---- */}
            <motion.article
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.24, ease: [0.2, 0, 0, 1] }}
              className="relative overflow-hidden rounded-k-lg border-2 border-k-green-500 bg-k-green-50 p-4 shadow-[0_4px_0_hsl(var(--k-green-700))] sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="k-overline text-k-green-800">Aprender</p>
                  <h2 className="k-h2 mt-1 text-k-green-800">A tua primeira palavra</h2>
                  <p className="k-body-sm mt-1 text-k-green-800">
                    Diz «Kalunga!» hoje. Amanhã já conversas.
                  </p>
                </div>
                <CardPalette tone="book" className="h-14 w-14 rounded-k-md" />
              </div>

              {/* Momento de lição: superfície plana, sem relevo */}
              <div className="mt-4 rounded-k-md border border-k-green-500/50 bg-k-surface px-4 py-3">
                <p className="k-display text-k-green-800">Kalunga!</p>
                <div className="mt-1 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => ouvir("Kalunga")}
                    aria-label="Ouvir Kalunga"
                    className={cn(
                      "grid h-12 w-12 shrink-0 place-items-center rounded-k-md border-2 border-k-green-700 bg-k-green-500 text-k-green-800 shadow-[0_3px_0_hsl(var(--k-green-700))] transition-[transform,box-shadow] duration-kfast hover:brightness-[0.97] active:translate-y-0.5 active:shadow-none motion-reduce:transition-none motion-reduce:active:translate-y-0",
                      FOCUS_RING,
                    )}
                  >
                    <Volume2 className="h-5 w-5" strokeWidth={2.5} aria-hidden />
                  </button>
                  <span className="k-h3 text-k-ink">Bom dia!</span>
                </div>
                <p className="mt-2 k-caption text-k-ink-muted">
                  A tua primeira palavra em Umbundu.
                </p>
              </div>

              <Button
                variant="green"
                className="mt-3 w-full sm:w-auto"
                onClick={() => ouvir("Kalunga")}
              >
                <Volume2 className="h-5 w-5" strokeWidth={2.5} aria-hidden />
                Ouvir a pronúncia
              </Button>

              <p className="mt-3 k-caption text-k-green-800">
                5 minutos por dia · aprende ouvindo, repetindo e jogando.
              </p>
            </motion.article>

            {/* ---- 2. Descobre Angola: first story preview ---- */}
            <motion.article
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.24,
                delay: reduceMotion ? 0 : 0.05,
                ease: [0.2, 0, 0, 1],
              }}
              className="relative overflow-hidden rounded-k-lg border-2 border-k-brown bg-k-brown-50 p-4 shadow-[0_4px_0_hsl(var(--k-brown-700))] sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="k-overline text-k-brown-700">Cultura & lendas</p>
                  <h2 className="k-h2 mt-1 text-k-ink">Descobre Angola</h2>
                  <p className="k-body-sm mt-1 text-k-ink">
                    Provérbios, cozinha, música e festas das províncias Umbundu.
                  </p>
                </div>
                <CardPalette tone="drum" className="h-14 w-14 rounded-k-md" />
              </div>

              {HISTORIA_DESTAQUE && (
                <>
                  <div className="mt-4 flex items-start gap-3 rounded-k-md border border-k-brown/30 bg-k-surface p-3">
                    <img
                      src={HISTORIA_DESTAQUE.imagem}
                      alt=""
                      width={80}
                      height={80}
                      className="h-20 w-20 shrink-0 rounded-k-md border border-k-line object-cover"
                    />
                    <div className="min-w-0">
                      <h3 className="k-body font-extrabold leading-tight text-k-ink">
                        {HISTORIA_DESTAQUE.titulo}
                      </h3>
                      <p className="k-caption mt-1 leading-snug text-k-ink-muted">
                        {HISTORIA_DESTAQUE.subtitulo}.
                      </p>
                      <p className="k-caption mt-1.5 font-bold text-k-brown-700">
                        {HISTORIA_DESTAQUE.regiao.replace("Província do ", "")} · Cap. 1 de{" "}
                        {HISTORIA_DESTAQUE.capitulos.length} · {HISTORIA_DESTAQUE.duracaoMin} min
                      </p>
                    </div>
                  </div>
                  <Button variant="clay" size="lg" block className="mt-3" onClick={abrirHistoria}>
                    <BookOpen className="h-5 w-5" strokeWidth={2.5} aria-hidden />
                    Começar esta lenda
                  </Button>
                </>
              )}
            </motion.article>

            {/* ---- 3. As tuas ferramentas ---- */}
            <section aria-labelledby="kwendi-tools-title">
              <h2 id="kwendi-tools-title" className="k-overline text-k-ink-subtle">
                As tuas ferramentas
              </h2>

              <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
                {/* Dicionário Vivo — core learning tool, with a live word */}
                <motion.article
                  initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.22,
                    delay: reduceMotion ? 0 : 0.08,
                  }}
                  className="flex flex-col rounded-k-lg border border-k-line bg-k-surface p-4 lg:col-span-2 lg:row-span-2"
                >
                  <p className="k-overline text-k-blue-700">Aprende melhor</p>
                  <h3 className="k-h3 mt-0.5 text-k-ink">Dicionário Vivo</h3>
                  <p className="mt-1 k-caption leading-snug text-k-ink-muted">
                    Fala ou escreve. Ouve a pronúncia e guarda as palavras que queres lembrar.
                  </p>

                  <div className="mt-3 flex items-center gap-3 rounded-k-md border border-k-blue-500/40 bg-k-blue-50 px-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="k-h3 text-k-blue-700">{capitalizar(PALAVRA_DIC.umbundu)}</p>
                      <p className="k-body-sm text-k-ink">{PALAVRA_DIC.pt}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => ouvir(PALAVRA_DIC.umbundu)}
                      aria-label={`Ouvir ${PALAVRA_DIC.umbundu}`}
                      className={cn(
                        "grid h-12 w-12 shrink-0 place-items-center rounded-k-md border-2 border-k-line bg-k-surface text-k-ink transition-colors duration-kfast hover:bg-k-paper",
                        FOCUS_RING,
                      )}
                    >
                      <Volume2 className="h-5 w-5" strokeWidth={2.5} aria-hidden />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    <Button
                      variant="secondary"
                      aria-pressed={palavraGuardada}
                      onClick={toggleGuardarPalavra}
                    >
                      {palavraGuardada ? (
                        <Check className="h-5 w-5" strokeWidth={2.5} aria-hidden />
                      ) : (
                        <Plus className="h-5 w-5" strokeWidth={2.5} aria-hidden />
                      )}
                      {palavraGuardada ? "Guardada" : "Guardar palavra"}
                    </Button>
                    <span className="k-caption text-k-ink-muted" aria-live="polite">
                      {palavraGuardada ? "Está no teu Caderno." : ""}
                    </span>
                  </div>
                </motion.article>

                {/* Gemas & Missões — progression system */}
                <motion.article
                  initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.22,
                    delay: reduceMotion ? 0 : 0.12,
                  }}
                  className="rounded-k-lg border border-k-line bg-k-surface p-4"
                >
                  <p className="k-overline text-k-purple-700">Joga a tua jornada</p>
                  <h3 className="k-body mt-0.5 font-extrabold text-k-ink">Gemas & Missões</h3>
                  <p className="mt-1 k-caption leading-snug text-k-ink-muted">
                    Ganha gemas nas missões e troca-as na loja por baús e power-ups.
                  </p>
                  <div className="mt-3 flex items-center gap-2" aria-hidden>
                    {(["diamante", "bau", "raioxp"] as KwendiIconName[]).map((icone) => (
                      <span
                        key={icone}
                        className="grid h-10 w-10 place-items-center rounded-k-sm border border-k-line bg-k-paper"
                      >
                        <KwendiIcon name={icone} className="h-5 w-5" />
                      </span>
                    ))}
                  </div>
                </motion.article>

                {/* Modo Furtivo — access/privacy choice */}
                <motion.article
                  initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.22,
                    delay: reduceMotion ? 0 : 0.16,
                  }}
                  className="flex items-start gap-3 rounded-k-lg border border-k-line bg-k-surface p-4"
                >
                  <span
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-k-sm border border-k-indigo-500/40 bg-k-indigo-50"
                    aria-hidden
                  >
                    <KwendiIcon name="mascara" className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="k-overline text-k-indigo-700">Ao teu ritmo</p>
                    <h3 className="k-body mt-0.5 font-extrabold text-k-ink">Modo Furtivo</h3>
                    <p className="mt-1 k-caption leading-snug text-k-ink-muted">
                      Explora durante 7 dias sem criar conta.
                    </p>
                  </div>
                </motion.article>
              </div>
            </section>

            {/* ---- 4. Conhece a família Kwendi ---- */}
            <section aria-labelledby="kwendi-family-title" className="mt-2">
              <div className="flex items-end justify-between gap-3">
                <h2 id="kwendi-family-title" className="k-overline text-k-ink-subtle">
                  Conhece a família Kwendi
                </h2>
                <span className="k-caption flex-shrink-0 text-k-ink-subtle">
                  <span className="sm:hidden">Toca numa personagem</span>
                  <span className="hidden sm:inline">Escolhe uma personagem</span>
                </span>
              </div>

              <div className="-mx-4 mt-3 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-4 pb-2 scrollbar-none sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-3 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-6">
                {CHARACTERS.map((character, index) => (
                  <motion.button
                    key={character.name}
                    type="button"
                    onClick={() => openCharacter(character)}
                    aria-label={`Conhecer ${character.name}, ${character.papel}`}
                    initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.22,
                      delay: reduceMotion ? 0 : 0.05 + index * 0.03,
                      ease: [0.2, 0, 0, 1],
                    }}
                    className={cn(
                      "flex w-28 flex-shrink-0 snap-start flex-col items-center gap-1.5 rounded-k-lg border border-k-line bg-k-surface p-3 text-center transition-colors duration-kfast hover:border-k-line-strong hover:bg-k-paper sm:w-auto sm:min-w-0 lg:flex-row lg:gap-3 lg:p-3 lg:text-left",
                      character.posicao,
                      FOCUS_RING,
                    )}
                  >
                    <span
                      className={cn(
                        "h-16 w-16 shrink-0 overflow-hidden rounded-k-pill border-2",
                        character.anel,
                      )}
                    >
                      <img
                        src={character.img}
                        alt=""
                        width={64}
                        height={64}
                        className="h-full w-full object-cover object-top"
                      />
                    </span>
                    <span className="flex min-w-0 flex-col items-center lg:items-start">
                      <span className="k-body-sm max-w-full truncate font-extrabold leading-tight text-k-ink">
                        {character.name}
                      </span>
                      <span
                        className={cn(
                          "mt-0.5 hidden max-w-full items-center gap-1 k-caption font-bold leading-tight lg:inline-flex",
                          character.corPista,
                        )}
                      >
                        <KwendiIcon name={character.pistaIcone} className="h-4 w-4 shrink-0" />
                        <span className="truncate">{character.pista}</span>
                      </span>
                    </span>
                  </motion.button>
                ))}
              </div>
            </section>
          </div>
        </main>

        {/* ---- Footer: one action ---- */}
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-k-line bg-k-paper/95 backdrop-blur">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.35,
              delay: reduceMotion ? 0 : 0.15,
              ease: [0.2, 0, 0, 1],
            }}
            className="mx-auto w-full max-w-3xl px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5 lg:max-w-5xl"
          >
            <Button block size="lg" onClick={handleContinue}>
              Começar a minha jornada
            </Button>
            <p className="k-caption mt-2 text-center text-k-ink-subtle">
              <Link to="/privacy" className="underline underline-offset-2 hover:text-k-ink">
                Política de Privacidade
              </Link>
              <span aria-hidden> · </span>
              <Link to="/terms" className="underline underline-offset-2 hover:text-k-ink">
                Termos de Uso
              </Link>
            </p>
          </motion.div>
        </div>
      </motion.div>

      {/* ---- Character viewer ---- */}
      <AnimatePresence initial={false}>
        {selectedCharacter && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-k-scrim/60 p-5 backdrop-blur-sm"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
            onClick={() => setSelectedCharacter(null)}
            role="presentation"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="kwendi-character-dialog-title"
              initial={reduceMotion ? false : { opacity: 0, scale: 0.9, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: reduceMotion ? 1 : 0.96, y: reduceMotion ? 0 : 8 }}
              transition={{ duration: reduceMotion ? 0 : 0.22, ease: "easeOut" }}
              onClick={(event) => event.stopPropagation()}
              className="relative max-h-[92dvh] w-full max-w-sm overflow-y-auto rounded-k-lg border-2 border-k-line bg-k-surface p-5 text-center shadow-k-overlay"
            >
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setSelectedCharacter(null)}
                aria-label="Fechar personagem ampliada"
                className="absolute right-2 top-2 grid h-12 w-12 place-items-center rounded-k-pill text-k-ink-muted transition-colors duration-kfast hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
              >
                <X className="h-5 w-5" strokeWidth={2.5} aria-hidden />
              </button>

              <div
                className={cn(
                  "mx-auto h-36 w-36 overflow-hidden rounded-k-pill border-4",
                  selectedCharacter.anel,
                )}
              >
                <img
                  src={selectedCharacter.img}
                  alt=""
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <span
                className={cn(
                  "mt-3 inline-flex rounded-k-pill px-3 py-1 k-caption font-extrabold",
                  selectedCharacter.selo,
                )}
              >
                {selectedCharacter.papel}
              </span>
              <h2 id="kwendi-character-dialog-title" className="k-h2 mt-2 text-k-ink">
                {selectedCharacter.name}
              </h2>

              <div className="mt-3 rounded-k-lg rounded-tl-sm border border-k-line bg-k-paper px-4 py-3 text-left">
                <KwendiIcon name="aspas" className="h-4 w-4" />
                <p className="k-body font-extrabold leading-snug text-k-ink">
                  “{selectedCharacter.saudacao}”
                </p>
                <p className="k-caption mt-1 text-k-ink-muted">{selectedCharacter.traducao}</p>
              </div>

              <div className="mt-3 rounded-k-lg border border-k-line bg-k-surface px-4 py-3 text-left">
                <p className="k-overline text-k-brown-700">Sabias que…</p>
                <p className="k-body-sm mt-1 leading-snug text-k-ink">
                  {selectedCharacter.detalhe}
                </p>
              </div>

              <p className="mt-3 flex items-start justify-center gap-1.5 k-caption leading-snug text-k-ink-muted">
                <KwendiIcon name="mapa" className="h-4 w-4 shrink-0" />
                <span>
                  <span className="font-extrabold text-k-ink">Encontras-me em:</span>{" "}
                  {selectedCharacter.destino}
                </span>
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---- Story preview (guests) ---- */}
      <AnimatePresence initial={false}>
        {historiaAberta && HISTORIA_DESTAQUE && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-k-scrim/60 p-5 backdrop-blur-sm"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
            onClick={() => setHistoriaAberta(false)}
            role="presentation"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="kwendi-story-dialog-title"
              initial={reduceMotion ? false : { opacity: 0, scale: 0.9, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: reduceMotion ? 1 : 0.96, y: reduceMotion ? 0 : 8 }}
              transition={{ duration: reduceMotion ? 0 : 0.22, ease: "easeOut" }}
              onClick={(event) => event.stopPropagation()}
              className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-k-lg border-2 border-k-line bg-k-surface p-5 shadow-k-overlay"
            >
              <button
                ref={historiaCloseRef}
                type="button"
                onClick={() => setHistoriaAberta(false)}
                aria-label="Fechar história"
                className="absolute right-2 top-2 grid h-12 w-12 place-items-center rounded-k-pill bg-k-surface/90 text-k-ink-muted transition-colors duration-kfast hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
              >
                <X className="h-5 w-5" strokeWidth={2.5} aria-hidden />
              </button>

              <img
                src={HISTORIA_DESTAQUE.imagem}
                alt=""
                className="h-40 w-full rounded-k-md border border-k-line object-cover"
              />
              <p className="mt-3 k-overline text-k-brown-700">Cultura & lendas</p>
              <h2 id="kwendi-story-dialog-title" className="k-h2 mt-1 text-k-ink">
                {HISTORIA_DESTAQUE.titulo}
              </h2>
              <p className="k-caption mt-1 font-bold text-k-ink-muted">
                Capítulo 1 de {HISTORIA_DESTAQUE.capitulos.length} ·{" "}
                {HISTORIA_DESTAQUE.duracaoMin} min
              </p>
              <p className="mt-3 k-body-sm leading-relaxed text-k-ink">
                {HISTORIA_DESTAQUE.capitulos[0]?.paragrafos[0]}
              </p>

              <div className="mt-4 flex flex-col gap-2">
                <Button
                  block
                  onClick={() => {
                    setHistoriaAberta(false);
                    navigate(`/historias/${HISTORIA_DESTAQUE.id}`);
                  }}
                >
                  Ler a história completa
                </Button>
                <p className="k-caption text-center text-k-ink-muted">
                  Cria a tua conta para continuares a ler.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default FeaturesScreen;
