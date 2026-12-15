/**
 * ContaScreen — gestão de conta: foto, nome, e-mail (leitura), palavra-passe e eliminar conta.
 * Persistência local (a integrar com backend mais tarde).
 */
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Camera, Lock, Mail, Trash2, User as UserIcon, X } from "lucide-react";
import DefHeader from "@/screens/definicoes/_DefHeader";
import defaultAvatar from "@/assets/avatar.jpg";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import StealthContaPanel from "@/screens/definicoes/StealthContaPanel";
import { Button } from "@/components/kwendi/Button";
import { Card } from "@/components/kwendi/Card";

const KEY = "kwendi.def.conta";

type Conta = { nome: string; email: string; foto?: string };

/**
 * Downscale + JPEG-compress an uploaded image and return a small data URL.
 * Keeps avatars under ~40KB so we can safely store them in profiles.avatar_url.
 */
async function compressAvatar(file: File, size = 256, quality = 0.82): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    // cover-crop to square
    const s = Math.min(img.width, img.height);
    const sx = (img.width - s) / 2;
    const sy = (img.height - s) / 2;
    ctx.drawImage(img, sx, sy, s, s, 0, 0, size, size);
    return canvas.toDataURL("image/jpeg", quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}

const ContaScreen = () => {
  const { isStealth } = useAuth();
  return isStealth ? <StealthContaPanel /> : <SignupContaScreen />;
};

const SignupContaScreen = () => {
  const nav = useNavigate();
  const { user, signOut } = useAuth();
  const reduce = useReducedMotion() ?? false;
  const fileRef = useRef<HTMLInputElement>(null);
  const [conta, setConta] = useState<Conta>({ nome: "", email: "" });
  const [pwdAberto, setPwdAberto] = useState(false);
  const [eliminarAberto, setEliminarAberto] = useState(false);
  const [aEliminar, setAEliminar] = useState(false);
  const [aGuardarFoto, setAGuardarFoto] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setConta((c) => ({ ...c, ...JSON.parse(raw) }));
    } catch {
      /* noop */
    }
  }, []);

  // Sincronizar com o utilizador autenticado e com o perfil na base de dados.
  useEffect(() => {
    if (!user) return;
    const meta = (user.user_metadata ?? {}) as Record<string, any>;
    setConta((c) => ({
      ...c,
      email: user.email ?? c.email,
      nome: c.nome || meta.nome || user.email?.split("@")[0] || "",
      foto: c.foto || meta.avatar_url || meta.picture || undefined,
    }));
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("nome, avatar_url")
        .eq("id", user.id)
        .maybeSingle();
      if (cancelled || !data) return;
      setConta((c) => ({
        ...c,
        nome: data.nome ?? c.nome,
        foto: data.avatar_url ?? c.foto,
      }));
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const persist = (next: Conta) => {
    setConta(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* noop */
    }
  };

  const onPickFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (aGuardarFoto) return;
    setAGuardarFoto(true);
    try {
      const dataUrl = await compressAvatar(f);
      persist({ ...conta, foto: dataUrl });
      if (user) {
        const { error } = await supabase
          .from("profiles")
          .update({ avatar_url: dataUrl })
          .eq("id", user.id);
        if (error) {
          toast.error("Não foi possível guardar a foto: " + error.message);
          return;
        }
        await supabase.auth.updateUser({ data: { avatar_url: dataUrl } });
      }
      toast.success("Foto atualizada");
    } catch (err: any) {
      toast.error(err?.message || "Falha ao processar a imagem.");
    } finally {
      setAGuardarFoto(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const guardarNome = async () => {
    persist(conta);
    if (user) {
      const { error } = await supabase.auth.updateUser({ data: { nome: conta.nome } });
      if (error) return toast.error(error.message);
      try {
        await supabase.from("profiles").update({ nome: conta.nome }).eq("id", user.id);
      } catch { /* noop */ }
    }
    toast.success("Nome guardado");
  };

  const eliminarConta = async () => {
    if (aEliminar) return;
    setAEliminar(true);
    try {
      if (!user) {
        nav("/", { replace: true });
        return;
      }
      // Exige verificação OTP antes de eliminar.
      nav("/auth/otp", { state: { purpose: "account_delete" } });
    } finally {
      setAEliminar(false);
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
      <DefHeader titulo="Conta" subtitulo="Os teus dados pessoais" />

      <div className="px-4 py-6 pb-32 space-y-6">
        {/* Avatar */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative">
            <div className="h-28 w-28 overflow-hidden rounded-k-pill border-4 border-k-line bg-k-sunken">
              <img
                src={conta.foto || defaultAvatar}
                alt="A tua foto"
                className="h-full w-full object-cover"
              />
            </div>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              aria-label="Mudar foto"
              className="absolute -bottom-1 -right-1 grid h-12 w-12 place-items-center rounded-k-pill border-4 border-k-paper bg-k-red-600 text-white shadow-[0_3px_0_hsl(var(--k-red-700))] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
            >
              <Camera className="h-5 w-5" strokeWidth={2.5} aria-hidden />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onPickFoto}
            />
          </div>
          <p className="k-caption text-k-ink-muted">
            Toca no ícone para mudar a foto
          </p>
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

        {/* E-mail (leitura) */}
        <div>
          <span className="k-overline mb-1.5 flex items-center gap-1.5 text-k-ink-subtle">
            <Mail className="h-4 w-4" aria-hidden />
            E-mail
          </span>
          <div className="flex min-h-12 w-full items-center justify-between gap-3 rounded-k-md border border-k-line bg-k-sunken px-3 py-2.5 font-bold text-k-ink">
            <span className="truncate">{conta.email}</span>
            <span className="k-caption shrink-0 text-k-ink-subtle">FIXO</span>
          </div>
          <p className="k-caption mt-1.5 text-k-ink-muted">
            Para mudar o e-mail, contacta o suporte.
          </p>
        </div>

        {/* Ações */}
        <Card tone="flat" className="overflow-hidden divide-y divide-k-line">
          <RowButton
            icon={<Lock className="h-4 w-4 text-k-ink-muted" strokeWidth={2.5} aria-hidden />}
            label="Alterar palavra-passe"
            onClick={() => setPwdAberto(true)}
          />
          <RowButton
            icon={<Trash2 className="h-4 w-4 text-k-red-700" strokeWidth={2.5} aria-hidden />}
            label="Eliminar conta"
            destructive
            onClick={() => setEliminarAberto(true)}
          />
        </Card>
      </div>

      {/* Modal palavra-passe */}
      <SimpleModal aberto={pwdAberto} onFechar={() => setPwdAberto(false)} titulo="Alterar palavra-passe">
        <AlterarPasswordForm onPronto={() => setPwdAberto(false)} />
      </SimpleModal>

      {/* Modal eliminar */}
      <SimpleModal
        aberto={eliminarAberto}
        onFechar={() => setEliminarAberto(false)}
        titulo="Eliminar conta"
        destrutivo
      >
        <p className="k-body-sm mb-4 text-k-ink-muted">
          Esta ação é permanente. Vais perder progresso, conquistas e itens. Tens a certeza?
        </p>
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={() => setEliminarAberto(false)}>
            Cancelar
          </Button>
          <Button className="flex-1" onClick={eliminarConta} loading={aEliminar}>
            {aEliminar ? "A eliminar…" : "Eliminar"}
          </Button>
        </div>
      </SimpleModal>
    </motion.div>
  );
};

/* ---------- helpers ---------- */

const Field = ({
  icon,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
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

const RowButton = ({
  icon,
  label,
  onClick,
  destructive,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  destructive?: boolean;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex min-h-12 w-full items-center gap-3 px-4 py-3 text-left k-body font-extrabold transition-colors duration-kfast hover:bg-k-paper focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-inset ${
      destructive ? "text-k-red-700" : "text-k-ink"
    }`}
  >
    {icon}
    {label}
  </button>
);

const SimpleModal = ({
  aberto,
  onFechar,
  titulo,
  destrutivo,
  children,
}: {
  aberto: boolean;
  onFechar: () => void;
  titulo: string;
  destrutivo?: boolean;
  children: React.ReactNode;
}) => {
  const reduce = useReducedMotion() ?? false;
  return (
    <AnimatePresence>
      {aberto && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-end bg-k-scrim/60 backdrop-blur-sm sm:place-items-center"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.18 }}
          onClick={onFechar}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={titulo}
            onClick={(e) => e.stopPropagation()}
            initial={reduce ? false : { y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: reduce ? 0 : 40, opacity: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
            className="w-full rounded-t-k-lg border-t border-k-line bg-k-surface p-5 shadow-k-overlay sm:max-w-md sm:rounded-k-lg sm:border"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className={`k-h3 ${destrutivo ? "text-k-red-700" : "text-k-ink"}`}>
                {titulo}
              </h3>
              <button
                type="button"
                onClick={onFechar}
                aria-label="Fechar"
                className="grid h-12 w-12 shrink-0 place-items-center rounded-k-pill text-k-ink-muted hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
              >
                <X className="h-5 w-5" strokeWidth={2.5} aria-hidden />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const AlterarPasswordForm = ({ onPronto }: { onPronto: () => void }) => {
  const nav = useNavigate();
  const [nova, setNova] = useState("");
  const [conf, setConf] = useState("");

  const submeter = () => {
    if (nova.length < 8) return toast.error("A nova palavra-passe deve ter pelo menos 8 caracteres.");
    if (nova !== conf) return toast.error("A confirmação não coincide.");
    onPronto();
    nav("/auth/otp", { state: { purpose: "password_change", newPassword: nova, next: "/profile/conta" } });
  };

  return (
    <div className="space-y-3">
      <p className="k-caption text-k-ink-muted">
        Vais receber um código de 6 dígitos no e-mail para confirmar.
      </p>
      <Field icon={<Lock className="h-4 w-4" aria-hidden />} label="Nova palavra-passe" value={nova} onChange={setNova} type="password" />
      <Field icon={<Lock className="h-4 w-4" aria-hidden />} label="Confirmar nova" value={conf} onChange={setConf} type="password" />
      <Button block onClick={submeter}>
        Continuar
      </Button>
    </div>
  );
};

export default ContaScreen;