/**
 * WelcomeScreen.tsx
 * ------------------
 * Main landing screen after the splash.
 * Shows logo, scenic nature image, greeting in Umbundu/Portuguese,
 * motivational quote, and 3 action buttons.
 */

import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useEffect } from "react";
import natureRoad from "@/assets/nature-road.jpg";
import { useAuth } from "@/contexts/AuthContext";
import RouteSeo from "@/components/seo/RouteSeo";

/* Staggered animation container */
const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.2 },
  },
};

/* Each child fades up */
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

const WelcomeScreen = () => {
  const navigate = useNavigate();
  const { session, loading } = useAuth();

  useEffect(() => {
    if (!loading && session) navigate("/home", { replace: true });
  }, [loading, navigate, session]);

  return (
    <>
    <RouteSeo
      title="Bem-vindo ao Kwendi — Comece a aprender Umbundu"
      description="Crie a sua conta ou entre no modo furtivo para começar a aprender Umbundu e explorar a cultura angolana com o Kwendi."
      path="/welcome"
    />
    <motion.div
      className="app-shell app-shell--wide welcome-shell"
      style={{ minHeight: "100dvh" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.4 }}
    >
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="welcome-layout"
      >
        <motion.section variants={item} className="welcome-intro">
          <h1 className="sr-only">Kwendi — aprenda Umbundu e descubra a cultura angolana</h1>
          <div className="mb-1">
            <p className="text-lg font-bold leading-relaxed text-foreground">
              Kalunga, ndati okasi?
            </p>
            <p className="text-lg font-bold leading-relaxed text-foreground">
              Onduko yange ame <span className="text-primary">Kwendi</span>.
            </p>
          </div>
          <div className="mt-3">
            <p className="font-semibold text-muted-foreground">Você já fala Umbundu?</p>
            <p className="font-semibold text-muted-foreground">Ou não?</p>
            <p className="font-semibold text-muted-foreground">Junte-se a nós!</p>
          </div>
        </motion.section>

        <motion.section variants={item} className="welcome-landscape">
          <div className="welcome-landscape-frame">
            <img
              src={natureRoad}
              alt="Estrada entre árvores — o caminho para a descoberta"
            />
          </div>
          <p className="welcome-quote text-sm italic font-semibold">
            "Cada caminho começa com um primeiro passo.
            <br />
            Este é o teu rumo pela língua e cultura de Angola."
          </p>
        </motion.section>

        <motion.div variants={item} className="welcome-actions">
          <button
            className="btn-duo btn-duo-primary"
            onClick={() => navigate("/signup")}
          >
            Começar
          </button>

          <button
            className="btn-duo btn-duo-outline"
            onClick={() => navigate("/login")}
          >
            Já tenho conta
          </button>

          <button
            className="btn-duo btn-duo-gold"
            onClick={() => navigate("/stealth")}
          >
            Modo Furtivo
          </button>
        </motion.div>
      </motion.div>
    </motion.div>
    </>
  );
};

export default WelcomeScreen;
