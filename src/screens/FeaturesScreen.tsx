/**
 * FeaturesScreen.tsx
 * -------------------
 * Onboarding: what the app offers, and who the learner meets.
 *
 * Built on the Kwendi design system: paper surface, one accent per card as a
 * 4 px edge, no stickers, no emoji, no tilt. Every text size comes from the
 * type scale and every colour from the tokens (see DESIGN.md).
 */

import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  X,
  ShieldCheck,
  BookOpen,
  Search,
  Drum,
  Gem,
  Crown,
  type LucideIcon,
} from "lucide-react";
import { setFlag } from "@/lib/backend/prefsFlags";
import RouteSeo from "@/components/seo/RouteSeo";
import { Button } from "@/components/kwendi/Button";
import { Card } from "@/components/kwendi/Card";

import kwendiImg from "@/assets/characters/kwendi.jpg.asset.json";
import suzanaImg from "@/assets/characters/suzana.jpg.asset.json";
import kiameImg from "@/assets/characters/kiame.jpg.asset.json";
import otchaliImg from "@/assets/characters/otchali.jpg.asset.json";
import hossyImg from "@/assets/characters/hossy.jpg.asset.json";
import yellenImg from "@/assets/characters/yellen.jpg.asset.json";
import kekeHanImg from "@/assets/characters/keke-han.jpg.asset.json";

type Feature = {
  icon: LucideIcon;
  title: string;
  desc: string;
};

const FEATURES: Feature[] = [
  {
    icon: ShieldCheck,
    title: "Conta & Modo Furtivo",
    desc: "Cria conta e guarda o teu progresso, ou testa 7 dias sem compromisso.",
  },
  {
    icon: BookOpen,
    title: "Aprende Umbundu",
    desc: "Abecedário, lições, missões diárias e ofensivas para manter o ritmo.",
  },
  {
    icon: Search,
    title: "Dicionário Vivo",
    desc: "Pesquisa por voz ou texto, vê tradução, sinónimos e ouve a pronúncia.",
  },
  {
    icon: Drum,
    title: "Cultura Angolana",
    desc: "Curiosidades, gastronomia, música e festas das províncias Umbundu.",
  },
  {
    icon: Gem,
    title: "Gemas & Loja",
    desc: "Ganha gemas a completar missões e decora a tua casa no estilo mwangolé.",
  },
  {
    icon: Crown,
    title: "Premium",
    desc: "Sem anúncios, lições exclusivas, IA de conversação e modo offline.",
  },
];

const CHARACTERS = [
  { name: "Kwendi", img: kwendiImg.url },
  { name: "Avó Suzana", img: suzanaImg.url },
  { name: "Kiame", img: kiameImg.url },
  { name: "Otchali", img: otchaliImg.url },
  { name: "Hossy", img: hossyImg.url },
  { name: "Yellen", img: yellenImg.url },
  { name: "Keke & Han", img: kekeHanImg.url },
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
                Lições curtas, cultura angolana e uma família que fala contigo.
              </p>
            </div>
          </div>
        </header>

        {/* ---- Content ---- */}
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-5 pb-40">
          <section aria-labelledby="kwendi-features-title">
            <h2 id="kwendi-features-title" className="k-overline text-k-ink-subtle">
              O que tens aqui
            </h2>

            <ul className="mt-3 grid grid-cols-1 gap-2.5 min-[480px]:grid-cols-2">
              {FEATURES.map((feature, index) => (
                <motion.li
                  key={feature.title}
                  initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.22,
                    delay: reduceMotion ? 0 : index * 0.04,
                  }}
                >
                  <Card
                    as="article"
                    tone="flat"
                    className="flex h-full items-start gap-3 px-3.5 py-3"
                  >
                    <motion.span
                      aria-hidden
                      initial={reduceMotion ? false : { scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.3,
                        delay: reduceMotion ? 0 : index * 0.04 + 0.08,
                        ease: [0.2, 0, 0, 1],
                      }}
                      className="mt-0.5 grid h-11 w-11 flex-shrink-0 place-items-center rounded-k-sm bg-k-red-50 text-k-red-700"
                    >
                      <feature.icon className="h-5 w-5" strokeWidth={2.5} />
                    </motion.span>
                    <div className="min-w-0">
                      <h3 className="k-body font-extrabold text-k-ink">{feature.title}</h3>
                      <p className="k-body-sm mt-0.5 text-k-ink-muted">{feature.desc}</p>
                    </div>
                  </Card>
                </motion.li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="kwendi-family-title" className="mt-8">
            <div className="flex items-end justify-between gap-3">
              <h2 id="kwendi-family-title" className="k-overline text-k-ink-subtle">
                A tua família Kwendi
              </h2>
              <span className="k-caption flex-shrink-0 text-k-ink-subtle">Ampliar</span>
            </div>

            <div className="-mx-4 mt-3 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-1 scrollbar-none">
              {CHARACTERS.map((character) => (
                <button
                  key={character.name}
                  type="button"
                  onClick={() => openCharacter(character)}
                  aria-label={`Ampliar ${character.name}`}
                  className="flex w-[5.25rem] flex-shrink-0 snap-start flex-col items-center gap-1.5 rounded-k-md border border-k-line bg-k-surface px-1.5 py-2.5 transition-[background-color,transform] duration-kfast hover:-translate-y-0.5 hover:bg-k-sunken active:translate-y-0 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 motion-reduce:transform-none"
                >
                  <span className="h-14 w-14 overflow-hidden rounded-k-pill border-2 border-k-line bg-k-sunken">
                    <img
                      src={character.img}
                      alt=""
                      width={56}
                      height={56}
                      className="h-full w-full object-cover object-top"
                    />
                  </span>
                  <span className="k-caption w-full truncate text-center text-k-ink">
                    {character.name}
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
              className="relative w-full max-w-xs rounded-k-lg border border-k-line bg-k-surface p-5 text-center shadow-k-overlay"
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

              <div className="mx-auto h-40 w-40 overflow-hidden rounded-k-pill border-4 border-k-paper bg-k-sunken">
                <img
                  src={selectedCharacter.img}
                  alt=""
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <h2
                id="kwendi-character-dialog-title"
                className="k-h3 mt-4 text-k-ink"
              >
                {selectedCharacter.name}
              </h2>
              <p className="k-body-sm mt-1 text-k-ink-muted">
                Vais encontrar esta personagem nas lições.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default FeaturesScreen;
