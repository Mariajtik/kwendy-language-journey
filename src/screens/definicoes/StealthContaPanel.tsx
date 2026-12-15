/**
 * StealthContaPanel — variante do ecrã Conta para utilizadores em Modo Furtivo.
 * Permite guardar o progresso (converter para conta permanente) ou eliminá-lo.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Camera, Lock, Mail, ShieldAlert, Trash2, User as UserIcon, X } from "lucide-react";
import DefHeader from "@/screens/definicoes/_DefHeader";
import defaultAvatar from "@/assets/avatar.jpg";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import SocialAuthButtons from "@/components/SocialAuthButtons";
import { Button } from "@/components/kwendi/Button";
import { Card } from "@/components/kwendi/Card";

const KEY = "kwendi.def.conta";

type Conta = { nome: string; foto?: string };

function tempoRestante(iso: string | null): string {
  if (!iso) return "";
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return "expirado";
  const h = Math.floor(ms / 3_600_000);
  const d = Math.floor(h / 24);
  const hRest = h % 24;
  if (d > 0) return `${d}d ${hRest}h`;
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return `${h}h ${m}m`;
}

const StealthContaPanel = () => {
  const nav = useNavigate();
  const { user, stealthExpiraEm, signOut } = useAuth();
  const reduce = useReducedMotion() ?? false;
  const fileRef = useRef<HTMLInputElement>(null);

  const [conta, setConta] = useState<Conta>({ nome: "" });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [aConverter, setAConverter] = useState(false);
  const [eliminarAberto, setEliminarAberto] = useState(false);
  const [aEliminar, setAEliminar] = useState(false);

  const restante = useMemo(() => tempoRestante(stealthExpiraEm), [stealthExpiraEm]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setConta((c) => ({ ...c, ...JSON.parse(raw) }));
    } catch { /* noop */ }
  }, []);

  useEffect(() => {
    if (!user) return;
    const meta = (user.user_metadata ?? {}) as Record<string, any>;
    setConta((c) => ({ ...c, nome: c.nome || meta.nome || "Angola" }));
  }, [user]);

  const persist = (next: Conta) => {
    setConta(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* noop */ }
  };

  const onPickFoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      persist({ ...conta, foto: String(reader.result) });
      toast("Foto atualizada");
    };
    reader.readAsDataURL(f);
  };

  const guardarNome = async () => {
    persist(conta);
    if (user) {
      await supabase.auth.updateUser({ data: { nome: conta.nome } });
      try {
        await supabase.from("profiles").update({ nome: conta.nome }).eq("id", user.id);
      } catch { /* noop */ }
    }
    toast.success("Nome guardado");
  };

  const converter = async () => {
    if (aConverter) return;
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!emailOk) return toast.error("Introduz um e-mail válido.");
    if (password.length < 8) return toast.error("A palavra-passe deve ter pelo menos 8 caracteres.");
    setAConverter(true);
    try {
      const { data, error } = await supabase.functions.invoke("stealth-convert", {
        body: { email: email.trim(), password },
      });
      if (error) throw error;
      const errCode = (data as any)?.error as string | undefined;
      if (errCode === "email_in_use") {
        toast.error("Este e-mail já está registado. Usa outro ou faz login.");
        return;
      }
      if (errCode === "weak_password") {
        toast.error("Palavra-passe fraca — usa pelo menos 8 caracteres com variedade.");
        return;
      }
      if (errCode) {
        toast.error("Não foi possível criar a conta. Tenta de novo.");
        return;
      }
      if ((data as any)?.confirmation_required) {
        toast.success("Enviámos um link de confirmação. Confirma o e-mail para guardar a conta.");
        setPassword("");
        return;
      }
      await supabase.auth.refreshSession();
      toast.success("Conta criada — o teu progresso foi guardado.");
      setPassword("");
    } catch (e: any) {
      toast.error(e?.message || "Falha ao guardar progresso.");
    } finally {
      setAConverter(false);
    }
  };

  const converterComProvider = async (provider: "google" | "apple") => {
    try {
      // linkIdentity associa o provider à conta anónima atual, preservando o UUID.
      const anySb = supabase.auth as any;
      if (typeof anySb.linkIdentity !== "function") {
        toast.error("O login com este provedor ainda não está disponível aqui. Usa e-mail + palavra-passe para guardar o progresso.");
        return;
      }
      const { error } = await anySb.linkIdentity({
        provider,
        options: { redirectTo: window.location.origin + "/auth/callback" },
      });
      if (error) throw error;
    } catch (e: any) {
      toast.error(e?.message || "Não foi possível associar a conta social.");
    }
  };

  const eliminarProgresso = async () => {
    if (aEliminar) return;
    setAEliminar(true);
    try {
      const { error } = await supabase.functions.invoke("delete-account");
      if (error) throw error;
      await signOut().catch(() => {});
      try { localStorage.removeItem(KEY); } catch { /* noop */ }
      toast.success("Progresso eliminado.");
      nav("/", { replace: true });
    } catch (e: any) {
      toast.error(e?.message || "Não foi possível eliminar o progresso.");
    } finally {
      setAEliminar(false);
      setEliminarAberto(false);
    }
  };

  return (
    <motion.div
      className="app-shell app-shell--reading k-paper-grain"
      style={{ minHeight: "100dvh" }}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      <DefHeader titulo="Conta" subtitulo="Modo furtivo — sem e-mail" />

      <div className="px-4 py-6 pb-32 space-y-6">
        {/* Cabeçalho */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative">
            <div className="h-28 w-28 overflow-hidden rounded-k-pill border-4 border-k-line bg-k-sunken">
              <img src={conta.foto || defaultAvatar} alt="A tua foto" className="h-full w-full object-cover" />
            </div>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              aria-label="Mudar foto"
              className="absolute -bottom-1 -right-1 grid h-12 w-12 place-items-center rounded-k-pill border-4 border-k-paper bg-k-red-600 text-white shadow-[0_3px_0_hsl(var(--k-red-700))] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
            >
              <Camera className="h-5 w-5" strokeWidth={2.5} aria-hidden />
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPickFoto} />
          </div>

          <div className="inline-flex items-center gap-2 rounded-k-pill bg-k-yellow-50 px-3 py-1.5 k-overline text-k-yellow-700">
            <ShieldAlert className="h-4 w-4" aria-hidden />
            Modo furtivo · expira em {restante}
          </div>
        </div>

        {/* Nome */}
        <div className="space-y-2">
          <Field
            icon={<UserIcon className="w-4 h-4" />}
            label="Nome"
            value={conta.nome}
            onChange={(v) => setConta({ ...conta, nome: v })}
            placeholder="O teu nome"
          />
          <Button block onClick={guardarNome}>
            Guardar nome
          </Button>
        </div>

        {/* Bloco: guardar progresso */}
        <Card tone="raised" className="space-y-3 p-4">
          <div>
            <h2 className="k-h3 text-k-ink">Guardar o meu progresso</h2>
            <p className="k-caption mt-1 text-k-ink-muted">
              Cria uma conta agora e não perdes nada quando o modo furtivo expirar.
              O teu XP, itens e missões ficam associados à nova conta.
            </p>
          </div>

          <Field
            icon={<Mail className="w-4 h-4" />}
            label="E-mail"
            value={email}
            onChange={setEmail}
            placeholder="teu@email.com"
            type="email"
          />
          <Field
            icon={<Lock className="w-4 h-4" />}
            label="Palavra-passe (mín. 8)"
            value={password}
            onChange={setPassword}
            placeholder="••••••••"
            type="password"
          />

          <Button block onClick={converter} loading={aConverter}>
            {aConverter ? "A guardar…" : "Criar conta e manter progresso"}
          </Button>

          <div className="relative py-1">
            <div className="absolute inset-x-0 top-1/2 h-px bg-k-line" />
            <span className="relative left-1/2 inline-block -translate-x-1/2 bg-k-surface px-2 k-overline text-k-ink-subtle">
              ou
            </span>
          </div>

          <SocialAuthButtons mode="signup" onProvider={converterComProvider} />
        </Card>

        {/* Bloco: eliminar progresso */}
        <Card tone="flat" className="space-y-3 border-k-red-500/40 bg-k-red-50 p-4">
          <div>
            <h2 className="k-h3 text-k-red-700">Eliminar progresso agora</h2>
            <p className="k-caption mt-1 text-k-ink-muted">
              Se decidiste que já não tens nada para ver, podes apagar tudo antes dos 7 dias.
              Esta ação é permanente.
            </p>
          </div>
          <Button block onClick={() => setEliminarAberto(true)}>
            <Trash2 className="h-4 w-4" aria-hidden />
            Eliminar progresso
          </Button>
        </Card>
      </div>

      <AnimatePresence>
        {eliminarAberto && (
          <motion.div
            className="fixed inset-0 z-50 grid place-items-end bg-k-scrim/60 backdrop-blur-sm sm:place-items-center"
            initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.18 }}
            onClick={() => setEliminarAberto(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Eliminar progresso"
              onClick={(e) => e.stopPropagation()}
              initial={reduce ? false : { y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: reduce ? 0 : 40, opacity: 0 }}
              transition={reduce ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
              className="w-full rounded-t-k-lg border-t border-k-line bg-k-surface p-5 shadow-k-overlay sm:max-w-md sm:rounded-k-lg sm:border"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="k-h3 text-k-red-700">
                  Eliminar progresso
                </h3>
                <button
                  type="button"
                  onClick={() => setEliminarAberto(false)}
                  aria-label="Fechar"
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-k-pill text-k-ink-muted hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
                >
                  <X className="h-5 w-5" strokeWidth={2.5} aria-hidden />
                </button>
              </div>
              <p className="k-body-sm mb-4 text-k-ink-muted">
                Vais perder tudo: XP, itens, conquistas e histórico. Tens a certeza?
              </p>
              <div className="flex gap-2">
                <Button variant="secondary" className="flex-1" onClick={() => setEliminarAberto(false)}>
                  Cancelar
                </Button>
                <Button className="flex-1" onClick={eliminarProgresso} loading={aEliminar}>
                  {aEliminar ? "A eliminar…" : "Eliminar"}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const Field = ({
  icon, label, value, onChange, placeholder, type = "text",
}: {
  icon: React.ReactNode; label: string; value: string;
  onChange: (v: string) => void; placeholder?: string; type?: string;
}) => (
  <label className="block">
    <span className="k-overline mb-1.5 flex items-center gap-1.5 text-k-ink-subtle">
      {icon}
      {label}
    </span>
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      type={type}
      className="input-duo"
    />
  </label>
);

export default StealthContaPanel;