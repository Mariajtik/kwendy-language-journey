/**
 * SignupFlow.tsx
 * ---------------
 * Multi-step sign-up inspired by Duolingo's onboarding.
 * Steps:
 *  1. Username
 *  2. Email
 *  3. Password
 *  4. Learning motivation (optional)
 *  5. Level selection
 * After step 5 → success message.
 */

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowLeft, Check, Upload } from "lucide-react";
import { toast } from "sonner";
import logoImg from "@/assets/logo.jpg";
import avatarImg from "@/assets/avatar.jpg";
import PasswordInput from "@/components/PasswordInput";
import SocialAuthButtons from "@/components/SocialAuthButtons";
import { registerLocalUser } from "@/lib/adminRegistry";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { buildOAuthRedirectTo, rememberOAuthNext } from "@/lib/authRedirect";
import { Button } from "@/components/kwendi/Button";
import { PickerSheet, type PickerOption } from "@/components/kwendi/PickerSheet";
import { ProgressBar } from "@/components/kwendi/ProgressBar";
import { cn } from "@/lib/utils";

/** Angolan provinces shown as quick-pick chips */
const PROVINCES = [
  "Bengo", "Benguela", "Bié", "Cabinda", "Cuando", "Cuando Cubango",
  "Cuanza Norte", "Cuanza Sul", "Cunene", "Huambo", "Huíla",
  "Icolo e Bengo", "Luanda", "Lunda Norte", "Lunda Sul", "Malanje",
  "Moxico", "Moxico Leste", "Namibe", "Uíge", "Zaire",
];

/** World countries with ISO codes (for the "Outro" option) */
const COUNTRIES: { name: string; iso: string }[] = [
  { name: "Afeganistão", iso: "AF" }, { name: "África do Sul", iso: "ZA" },
  { name: "Albânia", iso: "AL" }, { name: "Alemanha", iso: "DE" },
  { name: "Andorra", iso: "AD" }, { name: "Angola", iso: "AO" },
  { name: "Antígua e Barbuda", iso: "AG" }, { name: "Arábia Saudita", iso: "SA" },
  { name: "Argélia", iso: "DZ" }, { name: "Argentina", iso: "AR" },
  { name: "Arménia", iso: "AM" }, { name: "Austrália", iso: "AU" },
  { name: "Áustria", iso: "AT" }, { name: "Azerbaijão", iso: "AZ" },
  { name: "Bahamas", iso: "BS" }, { name: "Bangladesh", iso: "BD" },
  { name: "Barbados", iso: "BB" }, { name: "Barém", iso: "BH" },
  { name: "Bélgica", iso: "BE" }, { name: "Belize", iso: "BZ" },
  { name: "Benim", iso: "BJ" }, { name: "Bielorrússia", iso: "BY" },
  { name: "Bolívia", iso: "BO" }, { name: "Bósnia e Herzegovina", iso: "BA" },
  { name: "Botsuana", iso: "BW" }, { name: "Brasil", iso: "BR" },
  { name: "Brunei", iso: "BN" }, { name: "Bulgária", iso: "BG" },
  { name: "Burquina Faso", iso: "BF" }, { name: "Burundi", iso: "BI" },
  { name: "Butão", iso: "BT" }, { name: "Cabo Verde", iso: "CV" },
  { name: "Camarões", iso: "CM" }, { name: "Camboja", iso: "KH" },
  { name: "Canadá", iso: "CA" }, { name: "Catar", iso: "QA" },
  { name: "Cazaquistão", iso: "KZ" }, { name: "Chade", iso: "TD" },
  { name: "Chile", iso: "CL" }, { name: "China", iso: "CN" },
  { name: "Chipre", iso: "CY" }, { name: "Colômbia", iso: "CO" },
  { name: "Comores", iso: "KM" }, { name: "Congo", iso: "CG" },
  { name: "Coreia do Norte", iso: "KP" }, { name: "Coreia do Sul", iso: "KR" },
  { name: "Costa do Marfim", iso: "CI" }, { name: "Costa Rica", iso: "CR" },
  { name: "Croácia", iso: "HR" }, { name: "Cuba", iso: "CU" },
  { name: "Dinamarca", iso: "DK" }, { name: "Djibuti", iso: "DJ" },
  { name: "Dominica", iso: "DM" }, { name: "Egito", iso: "EG" },
  { name: "El Salvador", iso: "SV" }, { name: "Emirados Árabes Unidos", iso: "AE" },
  { name: "Equador", iso: "EC" }, { name: "Eritreia", iso: "ER" },
  { name: "Eslováquia", iso: "SK" }, { name: "Eslovénia", iso: "SI" },
  { name: "Espanha", iso: "ES" }, { name: "Estados Unidos", iso: "US" },
  { name: "Estónia", iso: "EE" }, { name: "Essuatíni", iso: "SZ" },
  { name: "Etiópia", iso: "ET" }, { name: "Fiji", iso: "FJ" },
  { name: "Filipinas", iso: "PH" }, { name: "Finlândia", iso: "FI" },
  { name: "França", iso: "FR" }, { name: "Gabão", iso: "GA" },
  { name: "Gâmbia", iso: "GM" }, { name: "Gana", iso: "GH" },
  { name: "Geórgia", iso: "GE" }, { name: "Granada", iso: "GD" },
  { name: "Grécia", iso: "GR" }, { name: "Guatemala", iso: "GT" },
  { name: "Guiana", iso: "GY" }, { name: "Guiné", iso: "GN" },
  { name: "Guiné Equatorial", iso: "GQ" }, { name: "Guiné-Bissau", iso: "GW" },
  { name: "Haiti", iso: "HT" }, { name: "Holanda", iso: "NL" },
  { name: "Honduras", iso: "HN" }, { name: "Hungria", iso: "HU" },
  { name: "Iémen", iso: "YE" }, { name: "Ilhas Marshall", iso: "MH" },
  { name: "Ilhas Salomão", iso: "SB" }, { name: "Índia", iso: "IN" },
  { name: "Indonésia", iso: "ID" }, { name: "Irão", iso: "IR" },
  { name: "Iraque", iso: "IQ" }, { name: "Irlanda", iso: "IE" },
  { name: "Islândia", iso: "IS" }, { name: "Israel", iso: "IL" },
  { name: "Itália", iso: "IT" }, { name: "Jamaica", iso: "JM" },
  { name: "Japão", iso: "JP" }, { name: "Jordânia", iso: "JO" },
  { name: "Kuwait", iso: "KW" }, { name: "Laos", iso: "LA" },
  { name: "Lesoto", iso: "LS" }, { name: "Letónia", iso: "LV" },
  { name: "Líbano", iso: "LB" }, { name: "Libéria", iso: "LR" },
  { name: "Líbia", iso: "LY" }, { name: "Liechtenstein", iso: "LI" },
  { name: "Lituânia", iso: "LT" }, { name: "Luxemburgo", iso: "LU" },
  { name: "Macedónia do Norte", iso: "MK" }, { name: "Madagáscar", iso: "MG" },
  { name: "Malásia", iso: "MY" }, { name: "Malawi", iso: "MW" },
  { name: "Maldivas", iso: "MV" }, { name: "Mali", iso: "ML" },
  { name: "Malta", iso: "MT" }, { name: "Marrocos", iso: "MA" },
  { name: "Maurícia", iso: "MU" }, { name: "Mauritânia", iso: "MR" },
  { name: "México", iso: "MX" }, { name: "Mianmar", iso: "MM" },
  { name: "Micronésia", iso: "FM" }, { name: "Moçambique", iso: "MZ" },
  { name: "Moldávia", iso: "MD" }, { name: "Mónaco", iso: "MC" },
  { name: "Mongólia", iso: "MN" }, { name: "Monténégro", iso: "ME" },
  { name: "Namíbia", iso: "NA" }, { name: "Nauru", iso: "NR" },
  { name: "Nepal", iso: "NP" }, { name: "Nicarágua", iso: "NI" },
  { name: "Níger", iso: "NE" }, { name: "Nigéria", iso: "NG" },
  { name: "Noruega", iso: "NO" }, { name: "Nova Zelândia", iso: "NZ" },
  { name: "Omã", iso: "OM" }, { name: "Palau", iso: "PW" },
  { name: "Panamá", iso: "PA" }, { name: "Papua-Nova Guiné", iso: "PG" },
  { name: "Paquistão", iso: "PK" }, { name: "Paraguai", iso: "PY" },
  { name: "Peru", iso: "PE" }, { name: "Polónia", iso: "PL" },
  { name: "Portugal", iso: "PT" }, { name: "Quénia", iso: "KE" },
  { name: "Quirguistão", iso: "KG" }, { name: "Quiribati", iso: "KI" },
  { name: "Reino Unido", iso: "GB" }, { name: "República Centro-Africana", iso: "CF" },
  { name: "República Checa", iso: "CZ" }, { name: "República Democrática do Congo", iso: "CD" },
  { name: "República Dominicana", iso: "DO" }, { name: "Roménia", iso: "RO" },
  { name: "Ruanda", iso: "RW" }, { name: "Rússia", iso: "RU" },
  { name: "Samoa", iso: "WS" }, { name: "Santa Lúcia", iso: "LC" },
  { name: "São Cristóvão e Neves", iso: "KN" }, { name: "São Marino", iso: "SM" },
  { name: "São Tomé e Príncipe", iso: "ST" }, { name: "São Vicente e Granadinas", iso: "VC" },
  { name: "Seicheles", iso: "SC" }, { name: "Senegal", iso: "SN" },
  { name: "Serra Leoa", iso: "SL" }, { name: "Sérvia", iso: "RS" },
  { name: "Singapura", iso: "SG" }, { name: "Síria", iso: "SY" },
  { name: "Somália", iso: "SO" }, { name: "Sri Lanka", iso: "LK" },
  { name: "Sudão", iso: "SD" }, { name: "Sudão do Sul", iso: "SS" },
  { name: "Suécia", iso: "SE" }, { name: "Suíça", iso: "CH" },
  { name: "Suriname", iso: "SR" }, { name: "Tailândia", iso: "TH" },
  { name: "Taiwan", iso: "TW" }, { name: "Tajiquistão", iso: "TJ" },
  { name: "Tanzânia", iso: "TZ" }, { name: "Timor-Leste", iso: "TL" },
  { name: "Togo", iso: "TG" }, { name: "Tonga", iso: "TO" },
  { name: "Trindade e Tobago", iso: "TT" }, { name: "Tunísia", iso: "TN" },
  { name: "Turcomenistão", iso: "TM" }, { name: "Turquia", iso: "TR" },
  { name: "Tuvalu", iso: "TV" }, { name: "Ucrânia", iso: "UA" },
  { name: "Uganda", iso: "UG" }, { name: "Uruguai", iso: "UY" },
  { name: "Usbequistão", iso: "UZ" }, { name: "Vanuatu", iso: "VU" },
  { name: "Vaticano", iso: "VA" }, { name: "Venezuela", iso: "VE" },
  { name: "Vietname", iso: "VN" }, { name: "Zâmbia", iso: "ZM" },
  { name: "Zimbabué", iso: "ZW" },
];

/** Country picker rows (built once, outside the render). */
const PAISES_PICKER: PickerOption[] = COUNTRIES.map((c) => ({
  value: c.name,
  label: c.name,
  iso: c.iso,
}));

const FONTES_OUTRAS: PickerOption[] = [
  { value: "Amigos", label: "Amigos" },
  { value: "Escola", label: "Escola" },
  { value: "Nenhuma das opções acima", label: "Nenhuma das opções acima" },
];

/** One option row. Selected state shows a red tint and a tick. */
const Option = ({ label, selected, onClick, className }: {
  label: string;
  selected: boolean;
  onClick: () => void;
  className?: string;
}) => (
  <button type="button" aria-pressed={selected} onClick={onClick} className={cn("k-choice", className)}>
    <span className="k-body">{label}</span>
    <Check
      className={cn("h-5 w-5 flex-shrink-0", selected ? "opacity-100" : "opacity-0")}
      strokeWidth={3}
      aria-hidden
    />
  </button>
);

/** Slide-in animation variants for each step */
const slideVariants = {
  enter: { x: 80, opacity: 0 },
  center: { x: 0, opacity: 1 },
  exit: { x: -80, opacity: 0 },
};

const SignupFlow = () => {
  const navigate = useNavigate();
  const reduce = useReducedMotion() ?? false;
  const { session } = useAuth();
  const isAuthed = !!session;

  /* Current step index (0-based) */
  const [step, setStep] = useState(0);

  /* Form data stored across all steps */
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [origin, setOrigin] = useState("");
  const [originCountry, setOriginCountry] = useState("");
  const [motivation, setMotivation] = useState("");
  const [level, setLevel] = useState("");
  const [source, setSource] = useState("");
  const [sourceOther, setSourceOther] = useState("");
  const [chokwe, setChokwe] = useState("");
  const [dailyGoal, setDailyGoal] = useState("");

  /* Profile photo — defaults to Kwendi logo */
  const [photo, setPhoto] = useState<string>(logoImg);
  const fileInputRef = useRef<HTMLInputElement>(null);

  /** Handle uploaded image file → downscale + compress + preview as data URL */
  const onPickFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = URL.createObjectURL(file);
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = url;
      });
      const size = 256;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d")!;
      const s = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
      URL.revokeObjectURL(url);
      setPhoto(canvas.toDataURL("image/jpeg", 0.82));
    } catch {
      const reader = new FileReader();
      reader.onload = () => setPhoto(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  /* Whether the flow is complete */
  const [done, setDone] = useState(false);

  /* --- Persistência do wizard para sobreviver ao redirect OAuth ---- */
  const PENDING_KEY = "kwendi.signup.pending";

  // Restaurar estado após regresso de OAuth
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(PENDING_KEY);
      if (!raw) return;
      const s = JSON.parse(raw);
      if (s.username) setUsername(s.username);
      if (s.email) setEmail(s.email);
      if (s.origin) setOrigin(s.origin);
      if (s.originCountry) setOriginCountry(s.originCountry);
      if (s.motivation) setMotivation(s.motivation);
      if (s.level) setLevel(s.level);
      if (s.source) setSource(s.source);
      if (s.sourceOther) setSourceOther(s.sourceOther);
      if (s.chokwe) setChokwe(s.chokwe);
      if (s.dailyGoal) setDailyGoal(s.dailyGoal);
      if (typeof s.step === "number") setStep(s.step);
    } catch {
      /* noop */
    }
  }, []);

  // Se, ao chegar aqui, já existe sessão OAuth e ainda estamos no step 1
  // (email/senha), saltar para o próximo — a conta já foi criada pelo Google.
  useEffect(() => {
    if (isAuthed && step === 1) setStep(2);
  }, [isAuthed, step]);

  /** Move to next step, or finish */
  const next = async () => {
    if (step < totalSteps - 1) {
      setStep(step + 1);
      return;
    }
    // Fim do fluxo — cria conta real no Supabase (ou apenas grava metadados
    // se o utilizador já entrou via OAuth).
    const provincia = origin && origin !== "Outro" ? origin : null;
    const pais = origin === "Outro" ? originCountry : "Angola";
    // Only send avatar if user picked a custom photo (data URL), not the
    // bundled default logo which is a same-origin asset path.
    const avatarUrl = photo.startsWith("data:") ? photo : null;
    const metadata = {
      nome: username,
      provincia,
      pais,
      motivacao: motivation || null,
      fonte_kwendi: source === "Outro" ? sourceOther : source || null,
      chokwe: chokwe || null,
      objetivo_diario: dailyGoal || null,
      nivel_declarado: level || null,
      tipo: "signup" as const,
    };
    try {
      if (isAuthed) {
        // Regresso de OAuth: só actualizar metadados
        const { error } = await supabase.auth.updateUser({ data: metadata });
        if (error) {
          toast.error(error.message || "Não foi possível guardar o perfil.");
          return;
        }
        // Persistir também no perfil da base de dados (garante que a
        // interface e a comunidade veem o nome/foto novos).
        try {
          const { data: sess } = await supabase.auth.getUser();
          const uid = sess.user?.id;
          if (uid) {
            await supabase
              .from("profiles")
              .update({
                nome: username,
                provincia,
                pais,
                motivacao: motivation || null,
                nivel_declarado: level || null,
                ...(avatarUrl ? { avatar_url: avatarUrl } : {}),
              })
              .eq("id", uid);
          }
        } catch { /* noop */ }
      } else {
        // Guarda defensiva contra o bug do 422 anonymous_provider_disabled
        if (!/\S+@\S+\.\S+/.test(email) || password.length < 6) {
          toast.error("Preencha um email válido e senha (mín. 6).");
          setStep(1);
          return;
        }
        const redirect = `${window.location.origin}/home`;
        const { data: signUpData, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: redirect, data: metadata },
        });
        if (error) {
          const msg = `${error.message}`.toLowerCase();
          if (msg.includes("already") || msg.includes("registered")) {
            toast.error("Este e-mail já está registado. Faz login.");
            navigate("/login");
            return;
          }
          toast.error(error.message || "Não foi possível criar a conta.");
          return;
        }
        // Se não houver sessão, o Supabase enviou e-mail de confirmação (OTP).
        if (!signUpData.session) {
          try { sessionStorage.removeItem(PENDING_KEY); } catch { /* noop */ }
          const nextRoute = level === "Iniciante"
            ? "/home"
            : "/nivelamento";
          navigate("/verify-email", { state: { email, next: nextRoute } });
          return;
        }
        // Sessão imediata → também escrever no perfil, pois o trigger
        // handle_new_user pode não incluir avatar_url do metadata.
        try {
          const uid = signUpData.user?.id;
          if (uid && avatarUrl) {
            await supabase
              .from("profiles")
              .update({ avatar_url: avatarUrl })
              .eq("id", uid);
          }
        } catch { /* noop */ }
      }
    } catch (e: any) {
      toast.error(e?.message || "Erro ao criar a conta.");
      return;
    }
    try { sessionStorage.removeItem(PENDING_KEY); } catch { /* noop */ }
    // Mantém também o registo local (back-compat com painel local).
    try {
      registerLocalUser({
        tipo: "signup",
        nome: username,
        email,
        provincia,
        pais,
        motivacao: motivation || null,
        nivel: level || null,
      });
    } catch {
      /* noop */
    }
    if (level === "Iniciante")
      navigate("/home", { state: { welcome: true, username } });
    else navigate("/nivelamento", { state: { level, username } });
  };

  /** Move back one step */
  const back = () => {
    if (step > 0) setStep(step - 1);
    else navigate(-1);
  };

  /* Total number of steps for the progress bar */
  const totalSteps = 8;

  /** Inicia OAuth guardando o estado do wizard para restaurar após regresso. */
  const handleSocialAuth = async (provider: "google" | "apple") => {
    try {
      sessionStorage.setItem(
        PENDING_KEY,
        JSON.stringify({
          step: 2,
          username,
          email,
          origin,
          originCountry,
          motivation,
          level,
          source,
          sourceOther,
          chokwe,
          dailyGoal,
        }),
      );
    } catch {
      /* noop */
    }
    rememberOAuthNext("/signup");
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: buildOAuthRedirectTo("/signup") },
    });
    if (error) {
      toast.error(
        `Provedor não configurado. Ative ${provider} no Supabase → Authentication → Providers.`,
      );
    }
  };

  /* Validação simples para habilitar o botão Continuar */
  const isEmailValid = /\S+@\S+\.\S+/.test(email);
  const canAdvance = (() => {
    if (step === 0) return username.trim().length > 0;
    if (step === 1) return isAuthed || (isEmailValid && password.length >= 6);
    if (step === 2)
      return origin !== "" && (origin !== "Outro" || originCountry !== "");
    if (step === 3) return motivation !== "";
    if (step === 4)
      return source !== "" && (source !== "Outro" || sourceOther !== "");
    if (step === 5) return level !== "";
    if (step === 6) return chokwe !== "";
    if (step === 7) return dailyGoal !== "";
    return true;
  })();

  /* ---- SUCCESS SCREEN ---- */
  if (done) {
    return (
      <div
        className="k-paper-grain app-shell app-shell--form flex flex-col items-center justify-center px-5"
        style={{ minHeight: "100dvh" }}
      >
        <motion.div
          initial={reduce ? false : { scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: reduce ? 0 : 0.3, ease: [0.2, 0, 0, 1] }}
          className="flex w-full max-w-xs flex-col items-center text-center"
        >
          <span className="grid h-20 w-20 place-items-center rounded-k-pill bg-k-green-500 text-k-green-800 shadow-[0_4px_0_hsl(var(--k-green-700))]">
            <Check className="h-10 w-10" strokeWidth={3} aria-hidden />
          </span>
          <h1 className="k-h2 mt-6 text-k-ink">Conta criada com sucesso!</h1>
          <p className="k-body mt-1 text-k-ink-muted">Bem-vindo/a ao Kwendi {username}!</p>
          <Button block size="lg" className="mt-8" onClick={() => navigate("/home")}>
            Começar a aprender
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      className="k-paper-grain app-shell app-shell--form flex flex-col px-5 py-6"
      style={{ minHeight: "100dvh" }}
    >
      {/* ---- HEADER: Back button + step progress ---- */}
      <div className="mb-7 flex items-center gap-3">
        <button
          type="button"
          onClick={back}
          aria-label="Voltar"
          className="grid h-12 w-12 flex-shrink-0 place-items-center rounded-k-md border border-k-line bg-k-surface text-k-ink transition-colors duration-kfast hover:bg-k-sunken focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={2.5} aria-hidden />
        </button>
        <div className="flex-1">
          <p className="k-overline mb-1.5 text-k-ink-muted">
            Passo {step + 1} de {totalSteps}
          </p>
          <ProgressBar
            value={((step + 1) / totalSteps) * 100}
            label={`Passo ${step + 1} de ${totalSteps}`}
          />
        </div>
      </div>

      {/* ---- STEP CONTENT (animated) ---- */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          variants={slideVariants}
          initial={reduce ? false : "enter"}
          animate="center"
          exit={reduce ? { opacity: 0 } : "exit"}
          transition={{ duration: reduce ? 0 : 0.3 }}
          className="flex-1 flex flex-col"
        >
          {/* Step 0: Username */}
          {step === 0 && (
            <>
              <h2 className="k-h1 mb-2 text-k-ink">
                Como podemos te chamar?
              </h2>
              <p className="k-body mb-6 text-k-ink-muted">
                Escolha um nome de usuário e uma foto de perfil.
              </p>

              {/* Profile photo preview */}
              <div className="flex flex-col items-center mb-6">
                <img
                  src={photo}
                  alt="Foto de perfil"
                  className="mb-2 h-24 w-24 rounded-k-pill border-4 border-k-red-500 object-cover shadow-k-rest"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-12 items-center gap-2 rounded-k-sm px-2 text-k-red-700 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
                >
                  <Upload className="h-4 w-4" strokeWidth={3} aria-hidden />
                  <span className="k-body-sm">Carregar foto</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={onPickFile}
                />
              </div>

              {/* Default avatar choices */}
              <p className="k-caption mb-2 text-center text-k-ink-muted">Ou escolhe uma das opções:</p>
              <div className="flex justify-center gap-4 mb-6">
                {[
                  { src: logoImg, label: "Logo Kwendi" },
                  { src: avatarImg, label: "Modo furtivo" },
                ].map((opt) => {
                  const selected = photo === opt.src;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setPhoto(opt.src)}
                      className="flex min-h-12 flex-col items-center gap-1 rounded-k-md p-1 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700"
                      aria-label={opt.label}
                    >
                      <img
                        src={opt.src}
                        alt={opt.label}
                        className={cn(
                          "h-14 w-14 rounded-k-pill border-4 object-cover transition-colors duration-kfast",
                          selected ? "border-k-red-500" : "border-k-line",
                        )}
                      />
                      <span className="k-caption text-k-ink-muted">{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              <input
                className="input-duo"
                placeholder="Nome de usuário"
                autoComplete="nickname"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </>
          )}

          {/* Step 1: Email + senha (com login social) */}
          {step === 1 && (
            <>
              <h2 className="k-h1 mb-2 text-k-ink">
                Crie sua conta
              </h2>
              <p className="k-body mb-6 text-k-ink-muted">
                Use um provedor ou cadastre-se com email.
              </p>

              <SocialAuthButtons mode="signup" onProvider={handleSocialAuth} />

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-k-line" />
                <span className="k-overline text-k-ink-subtle">ou</span>
                <div className="h-px flex-1 bg-k-line" />
              </div>

              <input
                className="input-duo mb-3"
                type="email"
                autoComplete="email"
                placeholder="email@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <PasswordInput
                value={password}
                onChange={setPassword}
                placeholder="Senha (mín. 6 caracteres)"
                className="mb-2"
              />
              <p className="k-caption mb-6 text-k-ink-muted">
                A tua senha deve ter no mínimo 6 caracteres.
              </p>
            </>
          )}

          {/* Step 2: Origin (province or country) */}
          {step === 2 && (
            <>
              <h2 className="k-h1 mb-2 text-k-ink">
                De onde és?
              </h2>
              <p className="k-body mb-6 text-k-ink-muted">
                Escolhe a tua província. Se não fores de Angola, escolhe "Outro".
              </p>
              <div className="mb-4 grid grid-cols-2 gap-2">
                {PROVINCES.map((opt) => (
                  <Option
                    key={opt}
                    label={opt}
                    selected={origin === opt}
                    onClick={() => {
                      setOrigin(opt);
                      setOriginCountry("");
                    }}
                  />
                ))}
                <Option
                  className="col-span-2"
                  label="Outro (fora de Angola)"
                  selected={origin === "Outro"}
                  onClick={() => setOrigin("Outro")}
                />
              </div>

              {origin === "Outro" && (
                <div className="mb-2">
                  <PickerSheet
                    title="Escolhe o teu país"
                    placeholder="Seleciona o teu país"
                    value={originCountry}
                    onChange={setOriginCountry}
                    options={PAISES_PICKER}
                    searchable
                    searchPlaceholder="Procurar país"
                    emptyText="Nenhum país com esse nome."
                  />
                </div>
              )}
            </>
          )}

          {/* Step 3: Motivation (optional) */}
          {step === 3 && (
            <>
              <h2 className="k-h1 mb-2 text-k-ink">
                O que te motiva a aprender?
              </h2>
              <p className="k-body mb-6 text-k-ink-muted">Escolhe a opção que mais combina contigo.</p>
              <div className="flex flex-col gap-2.5">
                {[
                  "Conectar com as minhas raízes",
                  "Curiosidade cultural",
                  "Comunicar com a família",
                  "Viagem a Angola",
                ].map((opt) => (
                  <Option
                    key={opt}
                    label={opt}
                    selected={motivation === opt}
                    onClick={() => setMotivation(opt)}
                  />
                ))}
              </div>
            </>
          )}

          {/* Step 4: Source — Como soube da Kwendi? */}
          {step === 4 && (
            <>
              <h2 className="k-h1 mb-2 text-k-ink">
                Como você soube da Kwendi?
              </h2>
              <p className="k-body mb-6 text-k-ink-muted">Ajuda-nos a chegar a mais pessoas.</p>
              <div className="flex flex-col gap-2.5">
                {[
                  "App Play Store",
                  "Facebook ou Instagram",
                  "YouTube",
                  "Busca do Google",
                  "TikTok",
                  "Outro",
                ].map((opt) => (
                  <Option
                    key={opt}
                    label={opt}
                    selected={source === opt}
                    onClick={() => {
                      setSource(opt);
                      if (opt !== "Outro") setSourceOther("");
                    }}
                  />
                ))}
              </div>
              {source === "Outro" && (
                <div className="mt-4">
                  <PickerSheet
                    title="Onde ouviste falar da Kwendi?"
                    placeholder="Seleciona uma opção"
                    value={sourceOther}
                    onChange={setSourceOther}
                    options={FONTES_OUTRAS}
                  />
                </div>
              )}
            </>
          )}

          {/* Step 5: Level */}
          {step === 5 && (
            <>
              <h2 className="k-h1 mb-2 text-k-ink">
                Qual é o seu nível?
              </h2>
              <p className="k-body mb-6 text-k-ink-muted">Selecione o que melhor te descreve.</p>
              <div className="flex flex-col gap-2.5">
                {["Iniciante", "Intermediário", "Avançado"].map((opt) => (
                  <Option
                    key={opt}
                    label={opt}
                    selected={level === opt}
                    onClick={() => setLevel(opt)}
                  />
                ))}
              </div>
            </>
          )}

          {/* Step 6: Umbundu knowledge */}
          {step === 6 && (
            <>
              <h2 className="k-h1 mb-2 text-k-ink">
                Quanto você entende de Umbundu?
              </h2>
              <p className="k-body mb-6 text-k-ink-muted">Para adaptarmos as lições a ti.</p>
              <div className="flex flex-col gap-2.5">
                {[
                  "Não sei nada de Umbundu",
                  "Conheço algumas palavras comuns",
                  "Consigo ter conversas simples",
                  "Consigo falar de assuntos variados",
                  "Consigo falar sobre a maioria dos assuntos em detalhes",
                ].map((opt) => (
                  <Option
                    key={opt}
                    label={opt}
                    selected={chokwe === opt}
                    onClick={() => setChokwe(opt)}
                  />
                ))}
              </div>
            </>
          )}

          {/* Step 7: Daily goal */}
          {step === 7 && (
            <>
              <h2 className="k-h1 mb-2 text-k-ink">
                Qual vai ser a sua meta diária?
              </h2>
              <p className="k-body mb-6 text-k-ink-muted">Podes mudar quando quiseres.</p>
              <div className="flex flex-col gap-2.5">
                {[
                  "3 minutos / dia",
                  "10 minutos / dia",
                  "15 minutos / dia",
                  "30 minutos / dia",
                ].map((opt) => (
                  <Option
                    key={opt}
                    label={opt}
                    selected={dailyGoal === opt}
                    onClick={() => setDailyGoal(opt)}
                  />
                ))}
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* ---- CONTINUE BUTTON ---- */}
      <div className="pt-5 pb-2">
        <Button block size="lg" onClick={next} disabled={!canAdvance}>
          {step === totalSteps - 1 ? "Vou cumprir a meta" : "Continuar"}
        </Button>
      </div>
    </div>
  );
};

export default SignupFlow;
