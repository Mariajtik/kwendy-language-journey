/**
 * WelcomeScreen.tsx
 * ------------------
 * Main landing screen after the splash.
 * Greeting in Umbundu/Portuguese, the landscape image, a quote and the three
 * entry actions. Built on the Kwendi design system (tokens only).
 */

import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect } from "react";
import natureRoad from "@/assets/nature-road.jpg";
import logo from "@/assets/logo.jpg";
import { useAuth } from "@/contexts/AuthContext";
import RouteSeo from "@/components/seo/RouteSeo";
import { Button } from "@/components/kwendi/Button";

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
        className="k-paper-grain app-shell app-shell--wide"
        style={{ minHeight: "100dvh" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, x: -40 }}
        transition={{ duration: reduce ? 0 : 0.35 }}
      >
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="mx-auto flex w-full max-w-5xl flex-col px-5 pb-8 pt-6 sm:px-8"
          style={{ minHeight: "100dvh" }}
        >
          {/* Brand row */}
          <motion.header variants={item} className="flex items-center gap-3">
            <img
              src={logo}
              alt=""
              className="h-11 w-11 rounded-k-md border border-k-line object-cover shadow-k-rest"
            />
            <div>
              <p className="k-overline text-k-red-700">Kwendi</p>
              <p className="k-caption text-k-ink-muted">Aprende Umbundu</p>
            </div>
          </motion.header>

          <div className="mt-8 grid flex-1 gap-8 lg:grid-cols-2 lg:items-center lg:gap-12">
            {/* Greeting */}
            <motion.section variants={item}>
              <h1 className="sr-only">Kwendi — aprenda Umbundu e descubra a cultura angolana</h1>
              <p className="k-display text-k-ink">Kalunga, ndati okasi?</p>
              <p className="k-h2 mt-1 text-k-ink">
                Onduko yange ame <span className="text-k-red-700">Kwendi</span>.
              </p>

              <p className="k-body mt-5 max-w-md text-k-ink-muted">
                Você já fala Umbundu? Ou não? Junte-se a nós!
              </p>
            </motion.section>

            {/* Landscape + quote */}
            <motion.section variants={item}>
              <div className="overflow-hidden rounded-k-lg border border-k-line bg-k-surface shadow-k-overlay">
                <img
                  src={natureRoad}
                  alt="Estrada entre árvores — o caminho para a descoberta"
                  className="aspect-[16/10] w-full object-cover lg:aspect-[4/3]"
                />
              </div>
              <figure className="mt-4 border-l-4 border-k-yellow-500 pl-3">
                <blockquote className="k-body-sm text-k-ink">
                  "Cada caminho começa com um primeiro passo. Este é o teu rumo pela língua e cultura de
                  Angola."
                </blockquote>
              </figure>
            </motion.section>
          </div>

          {/* Actions — one primary, one secondary, one quiet entry */}
          <motion.div variants={item} className="mt-8 lg:mt-10">
            <Button block size="lg" onClick={() => navigate("/signup")}>
              Começar
            </Button>

            <Button
              block
              variant="secondary"
              className="mt-3"
              onClick={() => navigate("/login")}
            >
              Já tenho conta
            </Button>

            <Button block variant="ghost" className="mt-1" onClick={() => navigate("/stealth")}>
              Modo Furtivo
            </Button>
            <p className="k-caption mt-1 text-center text-k-ink-subtle">
              Sem conta. Explora primeiro.
            </p>
          </motion.div>
        </motion.div>
      </motion.div>
    </>
  );
};

export default WelcomeScreen;
