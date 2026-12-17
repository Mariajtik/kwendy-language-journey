/**
 * KwendiChatScreen — Placeholder de Fase 1.
 * A funcionalidade completa (threads em `chat_threads` + `chat_mensagens`,
 * streaming via Lovable AI Gateway) volta na Fase 3.
 */
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, MessageSquare } from "lucide-react";

export default function KwendiChatScreen() {
  const nav = useNavigate();
  const reduced = useReducedMotion();
  return (
    <motion.div
      className="app-shell app-shell--form k-paper-grain flex flex-col items-center justify-center px-6 text-center"
      style={{ minHeight: "100dvh" }}
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <button
        onClick={() => nav(-1)}
        aria-label="Voltar"
        className="self-start mb-6 w-12 h-12 -ml-2 flex items-center justify-center rounded-k-md border-2 border-k-line bg-k-surface text-k-ink shadow-[0_3px_0_hsl(var(--k-line))] hover:bg-k-paper active:translate-y-0.5 active:shadow-none motion-reduce:active:translate-y-0 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper"
      >
        <ChevronLeft className="w-5 h-5" strokeWidth={2.5} aria-hidden />
      </button>
      <div className="w-16 h-16 rounded-k-lg flex items-center justify-center mb-4 border-2 border-k-line bg-k-red-50 text-k-red-700 shadow-[0_3px_0_hsl(var(--k-line))]">
        <MessageSquare className="w-8 h-8" aria-hidden />
      </div>
      <h1 className="k-h1 text-k-ink mb-2">Kwendi Chat IA</h1>
      <p className="k-body-sm text-k-ink-muted max-w-xs">
        A conversar com o Kwendi voltará em breve — estamos a migrar as tuas conversas
        para o novo backend.
      </p>
    </motion.div>
  );
}
