/**
 * WelcomeScreen.tsx
 * ------------------
 * Main landing screen after the splash.
 * Greeting in Umbundu/Portuguese, the brand quote and the three
 * entry actions. Built on the Kwendi design system (tokens only).
 */

import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect } from "react";
import logo from "@/assets/logo.jpg";
import natureRoad from "@/assets/nature-road.jpg";
import { useAuth } from "@/contexts/AuthContext";
import RouteSeo from "@/components/seo/RouteSeo";
import { Button } from "@/components/kwendi/Button";
import KwendiMotifBackdrop from "@/components/kwendi/KwendiMotifBackdrop";

const WelcomeScreen = () => {
  const navigate = useNavigate();
  const { session, loading } = useAuth();
  const reduce = useReducedMotion() ?? false;

  useEffect(() => {
    if (!loading && session) navigate("/home", { replace: true });
  }, [loading, navigate, session]);

  /* Staggered entrance. No movement when the phone asks for less motion. */
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: reduce ? 0 : 0.1, delayChildren: reduce ? 0 : 0.08 },
    },
  };
  const item = {
    hidden: { opacity: 0, y: reduce ? 0 : 16 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.35, ease: [0.2, 0, 0, 1] as const },
    },
  };

  return (
    <>
      <RouteSeo
        title="Bem-vindo ao Kwendi — Comece a aprender Umbundu"
        description="Crie a sua conta ou entre no modo furtivo para começar a aprender Umbundu e explorar a cultura angolana com o Kwendi."
        path="/welcome"
      />
      <motion.div
        className="k-paper-grain k-welcome-canvas app-shell app-shell--wide flex flex-col"
        style={{ minHeight: "100dvh" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, x: -40 }}
        transition={{ duration: reduce ? 0 : 0.35 }}
      >
        <KwendiMotifBackdrop />
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 pb-8 pt-6 sm:px-8 sm:pt-8"
        >
          {/* Brand block: centered, like the login screen */}
          <motion.header variants={item} className="flex flex-col items-center text-center">
            <img
              src={logo}
              alt="Kwendi"
              draggable={false}
              className="h-[clamp(4.5rem,9dvh,6rem)] w-[clamp(4.5rem,9dvh,6rem)] rounded-k-md border-2 border-k-red-700 object-cover shadow-[0_4px_0_hsl(var(--k-red-700))]"
            />
            <p className="k-caption mt-2 text-k-ink-muted">Aprende Umbundu</p>
          </motion.header>

          {/* Content panel: greeting, quote and actions in one balanced column */}
          <div className="flex flex-1 items-center justify-center py-8 sm:py-10">
            <motion.main
              variants={item}
              className="k-welcome-card relative isolate w-full max-w-xl overflow-hidden rounded-k-lg border border-k-line bg-k-surface px-5 py-7 sm:px-10 sm:py-9"
            >
              {/* Faint warm tint from the old road image, top of the card only */}
              <div aria-hidden="true" className="k-welcome-tint">
                <img src={natureRoad} alt="" draggable={false} />
              </div>

              <div className="relative z-10">
              <h1 className="sr-only">Kwendi — aprenda Umbundu e descubra a cultura angolana</h1>

              {/* Welcome message: primary focal point */}
              <p className="k-display text-k-ink">Kalunga, ndati okasi?</p>
              <p className="k-display mt-1 text-k-ink">
                Onduko yange ame <span className="text-k-red-700 dark:text-k-red-500">Kwendi</span>.
              </p>

              <p className="k-body mt-4 text-k-ink-muted">
                Você já fala Umbundu? Ou não? Junte-se a nós!
              </p>

              {/* Quote */}
              <figure className="mt-6 border-l-4 border-k-yellow-500 pl-4">
                <blockquote className="k-body-sm text-k-ink">
                  "Cada caminho começa com um primeiro passo. Este é o teu rumo pela língua e cultura de
                  Angola."
                </blockquote>
              </figure>

              {/* Actions — one primary, one secondary, one quiet entry */}
              <div className="mt-8">
                <Button block size="lg" onClick={() => navigate("/signup")}>
                  Começar
                </Button>

                <Button
                  block
                  size="lg"
                  variant="secondary"
                  className="mt-3"
                  onClick={() => navigate("/login")}
                >
                  Já tenho conta
                </Button>

                <Button
                  block
                  size="lg"
                  variant="ghost"
                  className="mt-2"
                  onClick={() => navigate("/stealth")}
                >
                  Modo Furtivo
                </Button>
                <p className="k-caption mt-1 text-center text-k-ink-subtle">
                  Sem conta. Explora primeiro.
                </p>
              </div>
              </div>
            </motion.main>
          </div>
        </motion.div>
      </motion.div>
    </>
  );
};

export default WelcomeScreen;
