import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/kwendi/Button";

const AdminLoginScreen = () => {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { login } = useAdminAuth();
  const navigate = useNavigate();

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);
    setBusy(true);
    try {
      const ok = await login(email.trim(), pass);
      if (ok) navigate("/grupo16Kwendi/dashboard", { replace: true });
      else setErro("Credenciais inválidas.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[100dvh] k-paper-grain text-k-ink flex items-center justify-center p-6">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm rounded-k-lg border-2 border-k-line bg-k-surface p-8 space-y-5 shadow-k-raised"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-k-md border-2 border-k-red-700 bg-k-red-600 text-white shadow-[0_3px_0_hsl(var(--k-red-700))]">
            <ShieldCheck className="h-6 w-6" aria-hidden />
          </div>
          <div>
            <div className="k-overline text-k-ink-muted">Kwendi</div>
            <div className="k-h3 text-k-ink">Acesso restrito</div>
          </div>
        </div>

        <div className="space-y-3">
          <label className="block">
            <span className="block k-overline text-k-ink-muted mb-1">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="off"
              className="input-duo"
            />
          </label>
          <label className="block">
            <span className="block k-overline text-k-ink-muted mb-1">Senha</span>
            <input
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              className="input-duo"
            />
          </label>
        </div>

        {erro && (
          <div role="alert" className="rounded-k-md border-2 border-k-red-500 bg-k-red-50 px-3 py-2 k-caption font-bold text-k-red-700">
            {erro}
          </div>
        )}

        <Button type="submit" variant="primary" block loading={busy}>
          {busy ? "A validar..." : "Entrar"}
        </Button>

        <p className="k-caption text-k-ink-subtle leading-relaxed">
          Área interna. Fora de qualquer fluxo do app.
        </p>
      </form>
    </div>
  );
};

export default AdminLoginScreen;
