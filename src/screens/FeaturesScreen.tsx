/**
 * FeaturesScreen.tsx
 * -------------------
 * Apresenta a aprendizagem e as personagens do Kwendi na primeira abertura.
 */

import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, X } from "lucide-react";
import { setFlag } from "@/lib/backend/prefsFlags";
import RouteSeo from "@/components/seo/RouteSeo";
import { Button } from "@/components/ui/button";

import kwendiImg from "@/assets/characters/kwendi.jpg.asset.json";
import suzanaImg from "@/assets/characters/suzana.jpg.asset.json";
import kiameImg from "@/assets/characters/kiame.jpg.asset.json";
import otchaliImg from "@/assets/characters/otchali.jpg.asset.json";
import hossyImg from "@/assets/characters/hossy.jpg.asset.json";
import yellenImg from "@/assets/characters/yellen.jpg.asset.json";
import kekeHanImg from "@/assets/characters/keke-han.jpg.asset.json";

const FEATURES = [
  {
    emoji: "🛡️",
    title: "Conta & Modo Furtivo",
    desc: "Cria conta e guarda o teu progresso, ou testa 7 dias sem compromisso.",
    color: "hsl(var(--kwendi-yellow))",
    tilt: -5,
  },
  {
    emoji: "📖",
    title: "Aprende Umbundu",
    desc: "Abecedário, lições, missões diárias e ofensivas para manter o ritmo.",
    color: "hsl(var(--kwendi-green))",
    tilt: 4,
  },
  {
    emoji: "🔎",
    title: "Dicionário Vivo",
    desc: "Pesquisa por voz ou texto, vê tradução, sinónimos e ouve a pronúncia.",
    color: "hsl(var(--kwendi-blue))",
    tilt: -3,
  },
  {
    emoji: "🥁",
    title: "Cultura Angolana",
    desc: "Curiosidades, gastronomia, música e festas das províncias Umbundu.",
    color: "hsl(var(--kwendi-peach))",
    tilt: 4,
  },
  {
    emoji: "💎",
    title: "Gemas & Loja",
    desc: "Ganha gemas a completar missões e decora a tua casa no estilo mwangolé.",
    color: "hsl(var(--kwendi-purple))",
    tilt: -4,
  },
  {
    emoji: "👑",
    title: "Premium",
    desc: "Sem anúncios, lições exclusivas, IA de conversação e modo offline.",
    color: "hsl(var(--kwendi-pink))",
    tilt: 3,
  },
];

const CHARACTERS = [
  { name: "Kwendi", img: kwendiImg.url, bg: "hsl(var(--kwendi-red) / 0.16)" },
  { name: "Avó Suzana", img: suzanaImg.url, bg: "hsl(var(--kwendi-peach) / 0.35)" },
  { name: "Kiame", img: kiameImg.url, bg: "hsl(var(--muted))" },
  { name: "Otchali", img: otchaliImg.url, bg: "hsl(var(--kwendi-blue) / 0.4)" },
  { name: "Hossy", img: hossyImg.url, bg: "hsl(var(--kwendi-yellow) / 0.55)" },
  { name: "Yellen", img: yellenImg.url, bg: "hsl(var(--kwendi-green) / 0.4)" },
  { name: "Keke & Han", img: kekeHanImg.url, bg: "hsl(var(--kwendi-red) / 0.16)" },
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
    previousFocusRef.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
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
        className="app-shell app-shell--wide kwendi-feature-shell flex min-h-dvh flex-col"
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.3 }}
      >
        <header className="kwendi-feature-header px-4 pb-5 pt-4 sm:px-8 sm:pb-6 lg:px-12">
          <div className="mx-auto w-full max-w-6xl">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(-1)}
              aria-label="Voltar"
              className="mb-3 rounded-full bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/25 hover:text-primary-foreground"
            >
              <ArrowLeft aria-hidden="true" />
            </Button>
            <h1 className="max-w-3xl text-3xl font-black leading-tight sm:text-4xl">
              Aqui, você aprende Umbundu de verdade!
            </h1>
            <p className="mt-2 font-semibold text-primary-foreground/85">
              Conhece o que o Kwendi tem para ti.
            </p>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-4 sm:gap-6 sm:px-8 sm:py-5 lg:px-12">
          <section aria-label="Funcionalidades do Kwendi" className="grid auto-rows-fr grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {FEATURES.map((feature, index) => (
              <motion.article
                key={feature.title}
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={reduceMotion ? undefined : { y: -3 }}
                transition={{ duration: reduceMotion ? 0 : 0.28, delay: reduceMotion ? 0 : index * 0.045 }}
                className="kwendi-feature-card flex min-h-32 flex-col rounded-lg p-3 sm:p-4"
                style={{ borderTopColor: feature.color }}
              >
                <div className="mb-2 flex items-center justify-between">
                  <motion.div
                    whileHover={reduceMotion ? undefined : { rotate: 0, scale: 1.08 }}
                    initial={{ rotate: feature.tilt }}
                    transition={{ duration: reduceMotion ? 0 : 0.2 }}
                    style={{ backgroundColor: feature.color }}
                    className="kwendi-feature-sticker flex h-10 w-10 items-center justify-center rounded-xl text-xl select-none"
                    aria-hidden="true"
                  >
                    {feature.emoji}
                  </motion.div>
                  <span className="text-xs font-extrabold text-muted-foreground/65">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h2 className="text-sm font-extrabold leading-tight text-foreground sm:text-base">
                  {feature.title}
                </h2>
                <p className="mt-1 text-xs font-semibold leading-snug text-muted-foreground sm:text-sm">
                  {feature.desc}
                </p>
              </motion.article>
            ))}
          </section>

          <section aria-labelledby="kwendi-family-title" className="min-w-0">
            <h2 id="kwendi-family-title" className="mb-2 text-lg font-extrabold text-foreground sm:text-xl">
              Conhece a tua família Kwendi
            </h2>
            <div className="flex items-start justify-between gap-1 overflow-x-auto pb-2 scrollbar-none sm:gap-3 lg:justify-center lg:gap-5">
              {CHARACTERS.map((character, index) => (
                <motion.div
                  key={character.name}
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.88, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  whileHover={reduceMotion ? undefined : { y: -3, scale: 1.035 }}
                  transition={{ duration: reduceMotion ? 0 : 0.25, delay: reduceMotion ? 0 : 0.08 + index * 0.035 }}
                  className="shrink-0"
                >
                  <Button
                    variant="ghost"
                    onClick={() => openCharacter(character)}
                    aria-label={`Ampliar ${character.name}`}
                    className="h-auto w-[4.25rem] flex-col gap-1 rounded-xl p-1 text-foreground hover:bg-secondary sm:w-[5.25rem] sm:gap-1.5"
                  >
                    <span
                      className="kwendi-feature-avatar-ring flex h-14 w-14 items-center justify-center overflow-hidden rounded-full ring-2 ring-background sm:h-16 sm:w-16"
                      style={{ backgroundColor: character.bg }}
                    >
                      <img src={character.img} alt="" className="h-full w-full object-cover object-top" />
                    </span>
                    <span className="max-w-full text-center text-xs font-bold leading-tight">
                      {character.name}
                    </span>
                  </Button>
                </motion.div>
              ))}
            </div>
          </section>
        </main>

        <footer className="border-t border-border/70 px-4 py-3 sm:px-8 lg:px-12">
          <div className="mx-auto w-full max-w-6xl">
            <Button
              onClick={handleContinue}
              className="btn-duo btn-duo-primary mx-auto block w-full max-w-lg"
            >
              Continuar
            </Button>
            <p className="mt-2 text-center text-xs font-semibold text-muted-foreground">
              <Link to="/privacy" className="underline underline-offset-2 hover:text-foreground">
                Política de Privacidade
              </Link>
              {"  ·  "}
              <Link to="/terms" className="underline underline-offset-2 hover:text-foreground">
                Termos de Uso
              </Link>
            </p>
          </div>
        </footer>
      </motion.div>

      <AnimatePresence initial={false}>
        {selectedCharacter && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/55 p-5 backdrop-blur-sm"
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
              className="relative flex max-h-full w-full max-w-sm flex-col items-center justify-center gap-4 py-8 text-center"
              initial={reduceMotion ? false : { opacity: 0, scale: 0.82, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: reduceMotion ? 1 : 0.94, y: reduceMotion ? 0 : 8 }}
              transition={{ duration: reduceMotion ? 0 : 0.24, ease: "easeOut" }}
              onClick={(event) => event.stopPropagation()}
            >
              <Button
                ref={closeButtonRef}
                variant="ghost"
                size="icon"
                onClick={() => setSelectedCharacter(null)}
                aria-label="Fechar personagem ampliada"
                className="absolute right-0 top-0 rounded-full bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/25 hover:text-primary-foreground"
              >
                <X aria-hidden="true" />
              </Button>
              <div
                className="flex h-56 w-56 items-center justify-center overflow-hidden rounded-full ring-4 ring-primary-foreground/90 shadow-xl sm:h-72 sm:w-72"
                style={{ backgroundColor: selectedCharacter.bg }}
              >
                <img
                  src={selectedCharacter.img}
                  alt=""
                  className="h-full w-full object-cover object-top opacity-95"
                />
              </div>
              <h2 id="kwendi-character-dialog-title" className="text-2xl font-black text-primary-foreground">
                {selectedCharacter.name}
              </h2>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default FeaturesScreen;