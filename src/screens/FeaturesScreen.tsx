/**
 * FeaturesScreen.tsx
 * -------------------
 * Onboarding: what the app offers, and who the learner meets.
 *
 * Built on the Kwendi design system: paper surface, one accent per block,
 * no stickers, no emoji, no tilt. Every text size comes from the type scale
 * and every colour from the tokens (see DESIGN.md).
 */

import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Check, Lock, X } from "lucide-react";
import KwendiIcon from "@/components/icons/KwendiIcon";
import { setFlag } from "@/lib/backend/prefsFlags";
import RouteSeo from "@/components/seo/RouteSeo";
import { Button } from "@/components/kwendi/Button";
import { Card } from "@/components/kwendi/Card";
import CardPalette, { type FeatureTone } from "@/components/kwendi/CardPalette";
import { cn } from "@/lib/utils";

import kwendiImg from "@/assets/characters/kwendi.jpg.asset.json";
import suzanaImg from "@/assets/characters/suzana.jpg.asset.json";
import kiameImg from "@/assets/characters/kiame.jpg.asset.json";
import otchaliImg from "@/assets/characters/otchali.jpg.asset.json";
import hossyImg from "@/assets/characters/hossy.jpg.asset.json";
import yellenImg from "@/assets/characters/yellen.jpg.asset.json";
import kekeHanImg from "@/assets/characters/keke-han.jpg.asset.json";

type CompactFeature = {
  tone: FeatureTone;
  title: string;
  tag: string;
  desc: string;
};

const COMPACT_FEATURES: CompactFeature[] = [
  {
    tone: "shield",
    title: "Modo Furtivo",
    tag: "Sem registo",
    desc: "Entra e usa o Kwendi durante 7 dias.",
  },
  {
    tone: "dictionary",
    title: "Dicionário Vivo",
    tag: "Voz & texto",
    desc: "Fala ou escreve. Ouve a pronúncia e guarda palavras.",
  },
  {
    tone: "gem",
    title: "Gemas & Loja",
    tag: "Mwangolé",
    desc: "Ganha gemas nas missões e decora a tua casa.",
  },
  {
    tone: "premium",
    title: "Premium",
    tag: "Offline",
    desc: "Sem anúncios, IA de conversação e lições exclusivas.",
  },
];

const CHARACTERS = [
  {
    name: "Kwendi",
    img: kwendiImg.url,
    papel: "Guia da viagem",
    saudacao: "Kalunga! Vem comigo, vamos aprender Umbundu.",
    traducao: "Bom dia! Vem comigo.",
    anel: "border-k-red-500 bg-k-red-50",
    selo: "bg-k-red-600 text-k-surface",
  },
  {
    name: "Avó Suzana",
    img: suzanaImg.url,
    papel: "Guardiã dos provérbios",
    saudacao: "Kalunga, meu filho! Trago histórias dos mais velhos.",
    traducao: "Bom dia!",
    anel: "border-k-brown bg-k-brown-50",
    selo: "border border-k-brown/40 bg-k-brown-50 text-k-brown-700",
  },
  {
    name: "Kiame",
    img: kiameImg.url,
    papel: "Contadora de histórias",
    saudacao: "Wakolapo? Senta, que eu conto uma história.",
    traducao: "Como estás?",
    anel: "border-k-yellow-500 bg-k-yellow-50",
    selo: "bg-k-yellow-500 text-k-yellow-800",
  },
  {
    name: "Otchali",
    img: otchaliImg.url,
    papel: "Amiga das conversas",
    saudacao: "Ame Otchali. Ove wakolapo?",
    traducao: "Eu sou a Otchali. E tu, como estás?",
    anel: "border-k-blue-500 bg-k-blue-50",
    selo: "bg-k-blue-500 text-k-blue-700",
  },
  {
    name: "Hossy",
    img: hossyImg.url,
    papel: "Exploradora das províncias",
    saudacao: "Wakolapo? Vamos ver a tua terra.",
    traducao: "Como estás?",
    anel: "border-k-green-500 bg-k-green-50",
    selo: "bg-k-green-500 text-k-green-800",
  },
  {
    name: "Yellen",
    img: yellenImg.url,
    papel: "Voz da música e das festas",
    saudacao: "Kalunga! Hoje há festa e música.",
    traducao: "Bom dia!",
    anel: "border-k-red-500 bg-k-red-50",
    selo: "bg-k-red-600 text-k-surface",
  },
  {
    name: "Keke & Han",
    img: kekeHanImg.url,
    papel: "Companheiros de aventura",
    saudacao: "Ndapandula calwa! Contigo a viagem é melhor.",
    traducao: "Muito obrigado!",
    anel: "border-k-purple-500 bg-k-surface",
    selo: "bg-k-purple-500 text-k-ink",
  },
];

type Character = (typeof CHARACTERS)[number];

const FeaturesScreen = () => {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion() ?? false;
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const handleContinue = () => {
    setFlag("kwendi_seen_features");
    navigate("/welcome", { replace: true });
  };

  const openCharacter = (character: Character) => {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSelectedCharacter(character);
  };

  useEffect(() => {
    if (!selectedCharacter) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusFrame = window.requestAnimationFrame(() => closeButtonRef.current?.focus());
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedCharacter(null);
      if (event.key === "Tab") {
        event.preventDefault();
        closeButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      window.requestAnimationFrame(() => previousFocusRef.current?.focus());
    };
  }, [selectedCharacter]);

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
          <div className="mx-auto flex max-w-3xl items-start gap-3 px-4 pt-3 pb-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Voltar"
              className="mt-0.5 grid h-12 w-12 flex-shrink-0 place-items-center rounded-k-md border border-k-line bg-k-surface text-k-ink transition-colors duration-kfast hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
            >
              <ArrowLeft className="h-5 w-5" strokeWidth={2.5} aria-hidden />
            </button>
            <div className="min-w-0 flex-1">
              <p className="k-overline text-k-red-700">Bem-vindo ao Kwendi</p>
              <h1 className="k-h1 mt-1 text-balance text-k-ink">Aprende Umbundu</h1>
              <p className="k-body-sm mt-1.5 text-k-ink-muted">
                Diz «Kalunga!» hoje. Amanhã já conversas.
              </p>
            </div>
          </div>
        </header>

        {/* ---- Content ---- */}
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-5 pb-40">
          <section aria-labelledby="kwendi-features-title">
            <h2 id="kwendi-features-title" className="k-overline text-k-ink-subtle">
              A viagem começa aqui
            </h2>

            <div className="mt-3 flex flex-col gap-3">
              {/* ---- Learning trail: main, expressive card ---- */}
              <motion.article
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.24, ease: [0.2, 0, 0, 1] }}
                className="relative overflow-hidden rounded-k-lg border-2 border-k-green-500 bg-k-green-50 p-4 shadow-[0_4px_0_hsl(var(--k-green-700))]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="k-overline text-k-green-800">Trilha de aprendizagem</p>
                    <h3 className="k-h2 mt-1 text-k-green-800">Aprende Umbundu</h3>
                    <p className="k-body-sm mt-1 text-k-green-800">
                      Começa com um «Kalunga!» e chega à tua primeira conversa.
                    </p>
                  </div>
                  <CardPalette tone="book" className="h-14 w-14 rounded-k-md" />
                </div>

                {/* Mini trail preview with a word chip */}
                <div className="mt-4 flex items-center gap-3 rounded-k-md border border-k-green-500/50 bg-k-surface px-3 py-2.5">
                  <div className="flex items-center gap-1" aria-hidden>
                    <span className="grid h-8 w-8 place-items-center rounded-k-pill border-2 border-k-green-700 bg-k-green-500 text-k-green-800 shadow-[0_2px_0_hsl(var(--k-green-700))]">
                      <Check className="h-4 w-4" strokeWidth={3.5} />
                    </span>
                    <span className="h-0.5 w-3 rounded-k-pill bg-k-green-700" />
                    <span className="grid h-9 w-9 place-items-center rounded-k-pill border-2 border-k-red-700 bg-k-red-600 text-k-surface shadow-[0_2px_0_hsl(var(--k-red-700))]">
                      <span className="k-caption font-extrabold">2</span>
                    </span>
                    <span className="h-0.5 w-3 rounded-k-pill bg-k-line-strong" />
                    <span className="grid h-8 w-8 place-items-center rounded-k-pill border-2 border-k-line bg-k-sunken text-k-ink-subtle shadow-[0_2px_0_hsl(var(--k-line-strong))]">
                      <Lock className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                  </div>
                  <div className="ml-auto min-w-0 text-right">
                    <p className="k-overline text-k-ink-subtle">Palavra do dia</p>
                    <p className="flex items-center justify-end gap-1.5 k-body font-extrabold text-k-ink">
                      <KwendiIcon name="som" className="h-4 w-4" />
                      Kalunga!
                    </p>
                  </div>
                </div>

                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {["Áudio nativo", "Lições curtas", "Missões diárias", "Ofensiva"].map((tag) => (
                    <li
                      key={tag}
                      className="rounded-k-pill border border-k-green-700/30 bg-k-surface px-2.5 py-1 k-caption font-bold text-k-green-800"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </motion.article>

              {/* ---- Culture & legends: warm card ---- */}
              <motion.article
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.24, delay: reduceMotion ? 0 : 0.05, ease: [0.2, 0, 0, 1] }}
                className="relative overflow-hidden rounded-k-lg border-2 border-k-brown bg-k-brown-50 p-4 shadow-[0_4px_0_hsl(var(--k-brown-700))]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="k-overline text-k-brown-700">Cultura & lendas</p>
                    <h3 className="k-h2 mt-1 text-k-ink">Cultura Angolana</h3>
                    <p className="k-body-sm mt-1 text-k-ink">
                      Provérbios, cozinha, música e festas das províncias Umbundu.
                    </p>
                  </div>
                  <CardPalette tone="drum" className="h-14 w-14 rounded-k-md" />
                </div>

                <div className="mt-4 flex items-center gap-2.5 rounded-k-md border border-k-brown/30 bg-k-surface p-2.5">
                  <span className="h-10 w-10 shrink-0 overflow-hidden rounded-k-pill border-2 border-k-brown bg-k-brown-50">
                    <img
                      src={suzanaImg.url}
                      alt=""
                      width={40}
                      height={40}
                      className="h-full w-full object-cover object-top"
                    />
                  </span>
                  <p className="min-w-0 k-caption leading-snug text-k-ink">
                    <span className="font-extrabold">Avó Suzana</span> abre cada história com um
                    provérbio dos mais velhos.
                  </p>
                </div>
              </motion.article>

              {/* ---- Compact extras: four small tactile pills ---- */}
              <ul className="grid grid-cols-1 gap-2.5 min-[480px]:grid-cols-2">
                {COMPACT_FEATURES.map((feature, index) => (
                  <motion.li
                    key={feature.title}
                    initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.22,
                      delay: reduceMotion ? 0 : 0.08 + index * 0.04,
                    }}
                  >
                    <Card
                      as="article"
                      tone="raised"
                      className="flex h-full items-start gap-3 p-3 transition-[transform,box-shadow] duration-kfast ease-[var(--k-ease-standard)] hover:-translate-y-0.5 hover:shadow-k-raised active:translate-y-1 active:shadow-none motion-reduce:transform-none"
                    >
                      <CardPalette
                        tone={feature.tone}
                        className="h-11 w-11 rounded-k-sm"
                        iconClassName="h-5 w-5"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="k-body-sm font-extrabold leading-tight text-k-ink">
                            {feature.title}
                          </h3>
                          <span className="rounded-k-pill border border-k-line bg-k-paper px-2 py-0.5 k-caption font-bold text-k-ink-muted">
                            {feature.tag}
                          </span>
                        </div>
                        <p className="k-caption mt-1 leading-snug text-k-ink-muted">
                          {feature.desc}
                        </p>
                      </div>
                    </Card>
                  </motion.li>
                ))}
              </ul>
            </div>
          </section>

          <section aria-labelledby="kwendi-family-title" className="mt-8">
            <div className="flex items-end justify-between gap-3">
              <h2 id="kwendi-family-title" className="k-overline text-k-ink-subtle">
                A tua família Kwendi
              </h2>
              <span className="k-caption flex-shrink-0 text-k-ink-subtle">
                Toca numa personagem
              </span>
            </div>

            <div className="-mx-4 mt-3 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-4 pb-2 scrollbar-none">
              {CHARACTERS.map((character) => (
                <button
                  key={character.name}
                  type="button"
                  onClick={() => openCharacter(character)}
                  aria-label={`Conhecer ${character.name}, ${character.papel}`}
                  className="flex w-40 flex-shrink-0 snap-start flex-col rounded-k-lg border-2 border-k-line bg-k-surface p-2.5 text-left shadow-[0_3px_0_hsl(var(--k-line))] transition-[transform,box-shadow,background-color] duration-kfast ease-[var(--k-ease-standard)] hover:-translate-y-0.5 hover:bg-k-paper hover:shadow-[0_5px_0_hsl(var(--k-line))] active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper motion-reduce:transform-none"
                >
                  <span
                    className={cn(
                      "inline-flex max-w-full self-start rounded-k-pill px-2 py-0.5 k-caption font-extrabold leading-tight",
                      character.selo,
                    )}
                  >
                    {character.papel}
                  </span>
                  <span className="mt-2 flex items-center gap-2">
                    <span
                      className={cn(
                        "h-12 w-12 shrink-0 overflow-hidden rounded-k-pill border-2",
                        character.anel,
                      )}
                    >
                      <img
                        src={character.img}
                        alt=""
                        width={48}
                        height={48}
                        className="h-full w-full object-cover object-top"
                      />
                    </span>
                    <span className="min-w-0 k-body-sm font-extrabold leading-tight text-k-ink">
                      {character.name}
                    </span>
                  </span>
                  <span className="mt-2 block rounded-k-md rounded-tl-none border border-k-line bg-k-paper px-2 py-1.5">
                    <span className="block k-caption leading-snug text-k-ink">
                      “{character.saudacao}”
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        </main>

        {/* ---- Footer: one action ---- */}
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-k-line bg-k-paper/95 backdrop-blur">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.35, delay: reduceMotion ? 0 : 0.15, ease: [0.2, 0, 0, 1] }}
            className="mx-auto w-full max-w-3xl px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
          >
            <Button block size="lg" onClick={handleContinue}>
              Continuar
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
              className="relative w-full max-w-sm rounded-k-lg border-2 border-k-line bg-k-surface p-5 text-center shadow-k-overlay"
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

              <p className="k-body-sm mt-3 text-k-ink-muted">
                Encontras {selectedCharacter.name} nas lições de Umbundu.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default FeaturesScreen;
