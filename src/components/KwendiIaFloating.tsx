/**
 * KwendiIaFloating — FAB de chat na Home usando Gemini (beta).
 * Streaming de texto puro via edge function `kwendi-ia-beta`.
 */
import { useEffect, useRef, useState } from "react";
import { FlaskConical, MessageSquare, Send, X } from "lucide-react";
import KwendiIcon from "@/components/icons/KwendiIcon";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type Msg = { role: "user" | "assistant"; content: string };

const focusRing =
  "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper";

export default function KwendiIaFloating() {
  const { user, session, isStealth, perfilPronto } = useAuth();
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: reduced ? "auto" : "smooth",
    });
  }, [msgs, open, reduced]);

  // Ocultar em modo furtivo para poupar quota Gemini.
  // Espera pela leitura do perfil: antes disso o modo furtivo ainda não é
  // conhecido e o botão aparecia e desaparecia logo que o ecrã abria.
  if (!user || !perfilPronto || isStealth) return null;

  const enviar = async () => {
    const texto = input.trim();
    if (!texto || busy) return;
    setInput("");
    const novo = [...msgs, { role: "user" as const, content: texto }];
    setMsgs([...novo, { role: "assistant", content: "" }]);
    setBusy(true);

    try {
      const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
      const res = await fetch(
        `https://${projectId}.supabase.co/functions/v1/kwendi-ia-beta`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.access_token ?? ""}`,
          },
          body: JSON.stringify({ messages: novo }),
        },
      );
      if (!res.ok || !res.body) {
        const err = await res.text();
        throw new Error(err || `HTTP ${res.status}`);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMsgs((prev) => {
          const copy = [...prev];
          copy[copy.length - 1] = { role: "assistant", content: acc };
          return copy;
        });
      }
    } catch (e) {
      console.error("[kwendi-ia] error", e);
      toast.error("Kwendi IA indisponível de momento. Tenta novamente.");
      setMsgs((prev) => prev.slice(0, -1));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {/* FAB */}
      <motion.button
        onClick={() => setOpen(true)}
        initial={reduced ? false : { scale: 0 }}
        animate={{ scale: 1 }}
        whileTap={reduced ? undefined : { scale: 0.92 }}
        className={cn(
          "fixed z-40 rounded-k-pill flex items-center justify-center",
          "bg-k-red-600 text-white border-2 border-k-red-700 shadow-[0_4px_0_hsl(var(--k-red-700))]",
          "active:translate-y-1 active:shadow-none motion-reduce:active:translate-y-0",
          focusRing,
        )}
        style={{
          bottom: "calc(env(safe-area-inset-bottom, 0px) + 92px)",
          right: 18,
          width: 60,
          height: 60,
        }}
        aria-label="Abrir Kwendi IA (beta)"
      >
        <MessageSquare className="w-6 h-6" strokeWidth={2.5} aria-hidden />
        <span className="absolute -top-1 -right-1 k-overline font-extrabold px-1.5 py-0.5 rounded-k-pill border border-k-line bg-k-yellow-500 text-k-yellow-800">
          BETA
        </span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 bg-k-scrim/60 z-50"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Kwendi IA (beta)"
              className="fixed inset-x-0 bottom-0 z-50 bg-k-paper rounded-t-k-lg border-t-2 border-x-2 border-k-line shadow-k-overlay flex flex-col"
              style={{ maxHeight: "80dvh", height: "80dvh" }}
              initial={reduced ? false : { y: "100%" }}
              animate={{ y: 0 }}
              exit={reduced ? { opacity: 0 } : { y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
            >
              <div className="flex items-center justify-between px-4 py-3 border-b-2 border-k-line">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-k-md flex items-center justify-center border-2 border-k-line bg-k-red-50 text-k-red-700">
                    <KwendiIcon name="pensador" className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="k-h3 text-k-ink leading-tight">Kwendi IA</p>
                    <p className="k-caption text-k-ink-muted">Powered by Gemini · Beta</p>
                  </div>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className={cn(
                    "w-12 h-12 rounded-k-pill flex items-center justify-center text-k-ink-muted hover:bg-k-sunken hover:text-k-ink",
                    focusRing,
                  )}
                  aria-label="Fechar"
                >
                  <X className="w-5 h-5" strokeWidth={2.5} aria-hidden />
                </button>
              </div>

              <div className="px-4 py-2 flex items-center justify-center gap-2 k-caption font-bold bg-k-yellow-500 text-k-yellow-800 border-b-2 border-k-yellow-700">
                <FlaskConical className="w-4 h-4 flex-shrink-0" aria-hidden />
                Versão beta — as respostas podem conter erros.
              </div>

              <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
                {msgs.length === 0 && (
                  <div className="k-body-sm text-center text-k-ink-muted py-8">
                    Olá! Sou o Kwendi. Pergunta-me algo sobre Umbundu ou Angola.
                  </div>
                )}
                {msgs.map((m, i) => (
                  <div
                    key={i}
                    className={cn(
                      "max-w-[85%] rounded-k-md px-3 py-2 k-body-sm whitespace-pre-wrap border-2",
                      m.role === "user"
                        ? "ml-auto bg-k-red-600 text-white border-k-red-700"
                        : "bg-k-surface text-k-ink border-k-line",
                    )}
                  >
                    {m.content || (busy && i === msgs.length - 1 ? "…" : "")}
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  enviar();
                }}
                className="flex items-center gap-2 p-3 border-t-2 border-k-line"
                style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)" }}
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Escreve a tua pergunta…"
                  disabled={busy}
                  aria-label="Mensagem para o Kwendi IA"
                  className="input-duo flex-1"
                />
                <button
                  type="submit"
                  disabled={busy || !input.trim()}
                  aria-label="Enviar"
                  className={cn(
                    "w-12 h-12 rounded-k-pill flex items-center justify-center flex-shrink-0",
                    "bg-k-red-600 text-white border-2 border-k-red-700 shadow-[0_3px_0_hsl(var(--k-red-700))]",
                    "active:translate-y-0.5 active:shadow-none disabled:opacity-45 disabled:shadow-none motion-reduce:active:translate-y-0",
                    focusRing,
                  )}
                >
                  <Send className="w-4 h-4" aria-hidden />
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
