/**
 * SplashScreen.tsx
 * ----------------
 * Two-phase splash:
 *  Phase 1 (0–5s): Solid crimson red screen — brand immersion.
 *  Phase 2 (5–8s): Logo fades in on the red background.
 * After phase 2 → navigate to /welcome with a smooth exit.
 */

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getLegacyFlag } from "@/lib/backend/prefsFlags";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { consumeOAuthNext, getOAuthErrorFromUrl } from "@/lib/authRedirect";
import RouteSeo from "@/components/seo/RouteSeo";

const SplashScreen = () => {
  const navigate = useNavigate();
  const { session, loading } = useAuth();
  const reduced = useReducedMotion();

  /** false = vermelho puro; true = vermelho + palavra "Kwendi" */
  const [showWordmark, setShowWordmark] = useState(false);

  useEffect(() => {
    const oauthError = getOAuthErrorFromUrl();
    if (oauthError) {
      toast.error(oauthError);
      navigate("/login", { replace: true });
      return;
    }

    if (loading) return;

    if (session) {
      navigate(consumeOAuthNext("/home"), { replace: true });
      return;
    }

    /* Fase 1 (1s vermelho puro) → Fase 2 (1s com wordmark). */
    const wordmarkTimer = setTimeout(() => setShowWordmark(true), 1000);

    /* Após mais 1s, segue para a próxima tela.
       Primeira visita → /apresentation; depois → /welcome. */
    const navTimer = setTimeout(() => {
      const seenApresentation = getLegacyFlag("kwendi_seen_apresentation");
      const next = seenApresentation ? "/welcome" : "/apresentation";
      navigate(next, { replace: true });
    }, 2000);

    return () => {
      clearTimeout(wordmarkTimer);
      clearTimeout(navTimer);
    };
  }, [loading, navigate, session]);

  return (
    <>
    <RouteSeo
      title="Kwendi — Aprenda Umbundu e a cultura de Angola"
      description="Kwendi é o app angolano para aprender Umbundu com lições curtas, cultura, histórias e a IA Kwendi. Comece hoje mesmo."
      path="/"
    />
    <motion.div
      className="app-shell app-shell--full flex items-center justify-center text-k-surface"
      style={{ background: "hsl(var(--k-red-600))", minHeight: "100dvh" }}
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.6 }}
    >
      <AnimatePresence>
        {showWordmark && (
          <motion.h1
            key="wordmark"
            className="font-black tracking-tight text-center select-none"
            style={{
              fontFamily: "'Nunito', sans-serif",
              fontWeight: 900,
              fontSize: "clamp(3.5rem, 18vw, 6rem)",
              letterSpacing: "-0.02em",
            }}
            initial={reduced ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduced ? 0 : 0.8, ease: "easeOut" }}
          >
            Kwendi
          </motion.h1>
        )}
      </AnimatePresence>
    </motion.div>
    </>
  );
};

export default SplashScreen;
