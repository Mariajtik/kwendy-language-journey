/**
 * StealthModeScreen.tsx
 * -----------------------
 * Explains the "Modo Furtivo" (stealth mode) feature.
 * Shows avatar, editable username, explanation, and an "Avançar" button
 * that activates stealth mode for 7 days.
 */

import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Check, Camera } from "lucide-react";
import avatar from "@/assets/avatar.jpg";
import { supabase } from "@/integrations/supabase/client";
import { registerLocalUser, setStealthActive } from "@/lib/adminRegistry";
import { Button } from "@/components/kwendi/Button";
import { useAcessibilidade } from "@/contexts/AcessibilidadeContext";
import { cn } from "@/lib/utils";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper";

const StealthModeScreen = () => {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const { temaEscuro } = useAcessibilidade();
  const nightClass = temaEscuro ? "k-night-page " : "";

  /* Editable username — defaults to "Angola" */
  const [username, setUsername] = useState("Angola");
  const [usernameError, setUsernameError] = useState<string | null>(null);

  /* Editable avatar photo */
  const [photo, setPhoto] = useState<string>(avatar);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  /* Moderation state */
  const [submitting, setSubmitting] = useState(false);
  const [policyError, setPolicyError] = useState<string | null>(null);

  /* Whether stealth mode has been activated */
  const [activated, setActivated] = useState(false);

  /* Username validation: no punctuation, max 24 chars */
  const PUNCT_REGEX = /[\p{P}\p{S}]/u;
  const validateUsername = (value: string): string | null => {
    if (!value.trim()) return "Insira um nome de usuário.";
    if (value.length > 24) return "O nome não pode exceder 24 caracteres.";
    if (PUNCT_REGEX.test(value)) return "Não são permitidos sinais de pontuação.";
    return null;
  };

  const onUsernameChange = (value: string) => {
    setUsername(value);
    setUsernameError(validateUsername(value));
    setPolicyError(null);
  };

  const onPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setPolicyError("A imagem deve ter no máximo 5MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result as string);
    reader.readAsDataURL(file);
    setPolicyError(null);
  };

  const handleAdvance = async () => {
    const err = validateUsername(username);
    if (err) {
      setUsernameError(err);
      return;
    }
    setSubmitting(true);
    setPolicyError(null);
    try {
      const isCustomPhoto = photo.startsWith("data:");
      const ativadoEm = new Date().toISOString();
      const expiraEm = new Date(Date.now() + 7 * 86400000).toISOString();

      // 1) Cria utilizador anónimo real (Supabase Anonymous Sign-in). O trigger
      //    handle_new_user marca o profile como stealth com expiração 7d.
      const { data: anonData, error: signUpError } = await supabase.auth.signInAnonymously({
        options: {
          data: {
            nome: username,
            pais: "Angola",
          },
        },
      });
      if (signUpError) throw signUpError;
      const uid = anonData.user?.id;
      if (uid) {
        // Garante que o nome escolhido fica no perfil (o trigger usou default).
        await supabase.from("profiles").update({ nome: username, pais: "Angola" }).eq("id", uid);
      }

      // 2) Agora, com sessão activa, chama a moderação (função requer JWT).
      const { data, error } = await supabase.functions.invoke("moderate-profile", {
        body: {
          username,
          imageBase64: isCustomPhoto ? photo : undefined,
        },
      });
      if (error) {
        // Rejeição do lado do servidor — encerra a sessão para não deixar conta órfã activa.
        await supabase.auth.signOut().catch(() => {});
        throw error;
      }
      if (data?.allowed) {
        // 2) Mantém também o estado local para back-compat.
        try {
          setStealthActive(ativadoEm, expiraEm);
          registerLocalUser({
            tipo: "stealth",
            nome: username,
            ativadoEm,
            expiraEm,
          });
        } catch {
          /* silencioso */
        }
        setActivated(true);
      } else {
        // Conteúdo rejeitado — termina a sessão furtiva recém-criada.
        await supabase.auth.signOut().catch(() => {});
        setPolicyError(
          data?.reason ||
            "A equipa Kwendi considerou este conteúdo ofensivo segundo a política da comunidade.",
        );
      }
    } catch (e) {
      setPolicyError("Não foi possível validar o perfil. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  };

  /* ---- ACTIVATED STATE ---- */
  if (activated) {
    return (
      <motion.div
        className={`${nightClass}app-shell app-shell--form k-paper-grain flex flex-col items-center justify-center px-6 text-center`}
        style={{ minHeight: "100dvh" }}
        initial={reduced ? false : { scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: reduced ? 0 : undefined }}
      >
        <div className="w-20 h-20 rounded-k-pill flex items-center justify-center mb-6 border-2 border-k-yellow-700 bg-k-yellow-500 text-k-yellow-800 shadow-[0_4px_0_hsl(var(--k-yellow-700))]">
          <Check className="w-10 h-10" strokeWidth={3} aria-hidden />
        </div>
        <h1 className="k-h1 text-k-ink mb-2 text-center">
          Modo furtivo ativado por 7 dias.
        </h1>
        <Button
          variant="primary"
          size="lg"
          className="mt-8 max-w-xs w-full"
          onClick={() => navigate("/home")}
        >
          Voltar ao início
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div
      className={`${nightClass}app-shell app-shell--form k-paper-grain flex flex-col px-6 py-6`}
      style={{ minHeight: "100dvh" }}
      initial={reduced ? false : { opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={reduced ? undefined : { opacity: 0, x: -40 }}
      transition={{ duration: reduced ? 0 : 0.35 }}
    >
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        aria-label="Voltar"
        className={cn(
          "mb-6 w-12 h-12 -ml-2 flex items-center justify-center self-start rounded-k-md border-2 border-k-line bg-k-surface text-k-ink shadow-[0_3px_0_hsl(var(--k-line))] hover:bg-k-paper active:translate-y-0.5 active:shadow-none motion-reduce:active:translate-y-0",
          focusRing,
        )}
      >
        <ArrowLeft className="w-5 h-5" strokeWidth={2.5} aria-hidden />
      </button>

      <div className="flex flex-col items-center">
        {/* Editable avatar */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={cn("relative mb-4 group rounded-k-pill", focusRing)}
          aria-label="Alterar foto"
        >
          <img
            src={photo}
            alt="Avatar"
            className="w-28 h-28 rounded-k-pill shadow-k-raised object-cover border-2 border-k-line"
          />
          <span className="absolute bottom-0 right-0 w-9 h-9 rounded-k-pill flex items-center justify-center border-2 border-k-surface bg-k-red-600 text-k-surface shadow-[0_2px_0_hsl(var(--k-red-700))]">
            <Camera className="w-4 h-4" aria-hidden />
          </span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={onPhotoChange}
          />
        </button>

        {/* Editable username */}
        <label className="k-body-sm text-k-ink-muted font-bold mb-1">
          Nome de usuário
        </label>
        <input
          className="input-duo text-center max-w-[220px]"
          value={username}
          maxLength={24}
          onChange={(e) => onUsernameChange(e.target.value)}
        />
        {usernameError && (
          <p role="alert" className="k-caption font-bold text-k-red-700 mt-2 text-center max-w-[260px]">
            {usernameError}
          </p>
        )}
        <p className="k-caption text-k-ink-muted mt-1 mb-6">
          {username.length}/24
        </p>

        {/* Explanation text */}
        <div className="text-center mb-8 px-2">
          <p className="k-body text-k-ink font-semibold leading-relaxed text-balance">
            O modo furtivo permite usar o Kwendi por 7 dias sem criar conta.
          </p>
          <p className="k-body text-k-ink-muted mt-3 leading-relaxed text-balance">
            Explore o aplicativo, aprenda algumas palavras e descubra a cultura antes de se comprometer.
          </p>
        </div>

        {/* Policy feedback */}
        {policyError && (
          <div role="alert" className="w-full max-w-xs mb-4 p-3 rounded-k-lg border-2 border-k-red-500 bg-k-red-50">
            <p className="k-body-sm text-k-red-700 font-bold text-center">
              {policyError}
            </p>
          </div>
        )}

        {/* Avançar button */}
        <Button
          variant="gold"
          size="lg"
          block
          className="max-w-xs"
          onClick={handleAdvance}
          loading={submitting}
          disabled={submitting || !!usernameError}
        >
          {submitting ? "A verificar..." : "Avançar"}
        </Button>
      </div>
    </motion.div>
  );
};

export default StealthModeScreen;
