/**
 * FeedbackModal — formulário para enviar feedback aos devs.
 * Chama a edge function `send-feedback`. O endereço de destino nunca é exposto.
 */
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X, Send, CheckCircle2 } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/kwendi/Button";
import { cn } from "@/lib/utils";

const schema = z.object({
  assunto: z.string().trim().min(3, "Assunto muito curto").max(120),
  mensagem: z.string().trim().min(10, "Escreve pelo menos 10 caracteres").max(2000),
});

type Props = { open: boolean; onClose: () => void };

const focusRing =
  "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper";

const FeedbackModal = ({ open, onClose }: Props) => {
  const reduced = useReducedMotion();
  const [assunto, setAssunto] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [loading, setLoading] = useState(false);
  const [sucesso, setSucesso] = useState(false);

  const submit = async () => {
    const parsed = schema.safeParse({ assunto, mensagem });
    if (!parsed.success) {
      toast({ title: "Verifica os campos", description: parsed.error.issues[0].message });
      return;
    }
    setLoading(true);
    try {
      // Garante um access token válido (refresh automático se expirado).
      const { data: sessionData, error: sessErr } = await supabase.auth.getSession();
      if (sessErr || !sessionData.session) {
        toast({
          title: "Sessão expirada",
          description: "Volta a iniciar sessão para enviar feedback.",
        });
        setLoading(false);
        return;
      }
      const { data, error } = await supabase.functions.invoke("send-feedback", {
        body: parsed.data,
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      setSucesso(true);
      setTimeout(() => {
        setSucesso(false);
        setAssunto("");
        setMensagem("");
        onClose();
      }, 1600);
    } catch (e: any) {
      toast({
        title: "Não foi possível enviar",
        description: e?.message === "rate_limited"
          ? "Aguarda um minuto antes de enviar outra mensagem."
          : "Tenta novamente daqui a pouco.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-k-scrim/60"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={reduced ? { duration: 0 } : undefined}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Enviar feedback"
            className="w-full max-w-md bg-k-paper rounded-t-k-lg border-t-2 border-x-2 border-k-line shadow-k-overlay overflow-hidden flex flex-col"
            style={{ maxHeight: "85vh" }}
            initial={reduced ? false : { y: "100%" }}
            animate={{ y: 0 }}
            exit={reduced ? { opacity: 0 } : { y: "100%" }}
            transition={reduced ? { duration: 0 } : { type: "spring", damping: 30, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3 border-b-2 border-k-line">
              <div className="min-w-0">
                <h2 className="k-h3 text-k-ink">Enviar feedback</h2>
                <p className="k-caption text-k-ink-muted">
                  A tua mensagem chega diretamente aos devs.
                </p>
              </div>
              <button
                onClick={onClose}
                aria-label="Fechar"
                className={cn(
                  "w-12 h-12 -mr-2 grid place-items-center flex-shrink-0 rounded-k-pill text-k-ink-muted hover:bg-k-sunken hover:text-k-ink",
                  focusRing,
                )}
              >
                <X className="w-5 h-5" strokeWidth={2.5} aria-hidden />
              </button>
            </div>
            <div className="px-5 py-4 space-y-3">
              {sucesso ? (
                <div className="flex flex-col items-center py-8 gap-3">
                  <CheckCircle2 className="w-14 h-14 text-k-green-700" strokeWidth={2.5} aria-hidden />
                  <p className="font-extrabold text-k-ink">Obrigado!</p>
                  <p className="k-body-sm text-k-ink-muted text-center">
                    O teu feedback foi enviado com sucesso.
                  </p>
                </div>
              ) : (
                <>
                  <label className="block">
                    <span className="block k-caption font-extrabold uppercase tracking-wide text-k-ink-muted mb-1">
                      Assunto
                    </span>
                    <input
                      value={assunto}
                      onChange={(e) => setAssunto(e.target.value)}
                      maxLength={120}
                      placeholder="Ex.: Sugestão para lições"
                      className="input-duo"
                    />
                  </label>
                  <label className="block">
                    <span className="block k-caption font-extrabold uppercase tracking-wide text-k-ink-muted mb-1">
                      Mensagem
                    </span>
                    <textarea
                      value={mensagem}
                      onChange={(e) => setMensagem(e.target.value)}
                      maxLength={2000}
                      rows={6}
                      placeholder="Conta-nos o que achas, dá sugestões ou reporta problemas."
                      className="w-full rounded-k-md border-2 border-k-line bg-k-surface px-4 py-3 font-semibold text-base text-k-ink placeholder:text-k-ink-subtle outline-none focus-visible:border-k-red-500 focus-visible:ring-[3px] focus-visible:ring-k-blue-700 resize-none"
                    />
                    <span className="block k-caption text-right text-k-ink-muted mt-1">
                      {mensagem.length}/2000
                    </span>
                  </label>
                  <Button
                    variant="primary"
                    block
                    loading={loading}
                    onClick={submit}
                  >
                    <Send className="w-4 h-4" aria-hidden />
                    {loading ? "A enviar…" : "Enviar"}
                  </Button>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FeedbackModal;
