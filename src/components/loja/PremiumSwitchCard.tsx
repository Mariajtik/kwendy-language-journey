/**
 * PremiumSwitchCard — card de degustação gratuita na secção Premium.
 * Um único switch global (persistido) liga/desliga todos os benefícios
 * viáveis do Pacote Premium. Está em degustação gratuita por tempo
 * indeterminado, portanto sem preço; o plano pago ($5 / 3 meses) vive no
 * PremiumPackCard, logo acima.
 *
 * Desligado: castanho (k-brown-700) com texto claro.
 * Ligado: o gradiente laranja antigo, com texto escuro (AA ≥ 4.5:1).
 */
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Camera, MessageCircle, type LucideIcon } from "lucide-react";
import KwendiIcon, { type KwendiIconName } from "@/components/icons/KwendiIcon";
import { useNavigate } from "react-router-dom";
import { usePremium } from "@/contexts/PremiumContext";

/* Gradiente laranja antigo; paragem inicial ligeiramente mais funda para o texto escuro passar AA. */
const FUNDO_ATIVO =
  "linear-gradient(135deg, hsl(28 92% 50%) 0%, hsl(35 94% 51%) 55%, hsl(45 96% 53%) 100%)";
const SOMBRA_ATIVA = "0 6px 0 hsl(18 80% 35%)";
const SOMBRA_INATIVA = "0 6px 0 hsl(var(--k-scrim))";

const BENEFICIOS_ATIVOS: { arte?: KwendiIconName; Icone?: LucideIcon; txt: string }[] = [
  { arte: "coracao", txt: "Vidas infinitas — pratica sem parar" },
  { arte: "raioxp", txt: "XP em dobro para sempre" },
  { arte: "chamaAcesa", txt: "Chama eterna — a tua ofensiva nunca cai" },
  { arte: "pensador", txt: "Dicas ilimitadas nas lições" },
  { arte: "tambor", txt: "Todas as músicas, histórias e itens de cultura desbloqueados" },
  { Icone: Camera, txt: "Posta com foto na comunidade" },
  { arte: "perfilComCoroa", txt: "Badge Premium no teu perfil" },
];

const EM_BREVE = [
  "Dicionário IA ilimitado",
  "Inglês e espanhol além do português",
  "Eventos exclusivos",
  "Estatísticas avançadas do progresso",
];

const PremiumSwitchCard = () => {
  const { ativo, toggle } = usePremium();
  const navigate = useNavigate();
  const reduce = useReducedMotion() ?? false;

  const forte = ativo ? "text-k-ink" : "text-k-surface";
  const suave = ativo ? "text-k-ink" : "text-k-surface/90";
  const painel = ativo ? "bg-k-surface/35" : "bg-k-surface/15";
  const painelFraco = ativo ? "bg-k-surface/25" : "bg-k-surface/10";
  const borda = ativo ? "border-k-ink/25" : "border-k-surface/30";
  const foco =
    "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper";

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
      className="relative col-span-2 overflow-hidden rounded-k-lg border-2 border-k-line bg-k-brown-700 transition-shadow duration-kslow"
      style={{ boxShadow: ativo ? SOMBRA_ATIVA : SOMBRA_INATIVA }}
    >
      {/* O gradiente laranja antigo entra quando o switch liga. */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: FUNDO_ATIVO }}
        initial={false}
        animate={{ opacity: ativo ? 1 : 0 }}
        transition={{ duration: reduce ? 0 : 0.35, ease: [0.2, 0, 0, 1] }}
      />
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-k-pill bg-k-surface/10"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-16 -left-12 h-48 w-48 rounded-k-pill bg-k-scrim/10"
        aria-hidden
      />

      <div className={`relative p-5 transition-colors duration-kbase ${forte}`}>
        {/* Faixa de promoção */}
        <div
          className={`mb-4 inline-flex items-center gap-1.5 rounded-k-pill border px-3 py-1.5 k-overline backdrop-blur ${painel} ${borda}`}
        >
          <KwendiIcon name="estrela" className="h-5 w-5" />
          Grátis em degustação · tempo indeterminado
        </div>

        <div className="mb-5 flex items-center gap-3">
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-k-md border-2 border-k-line bg-k-surface text-k-red-600 shadow-[0_4px_0_hsl(var(--k-scrim))]">
            <KwendiIcon name="perfilComCoroa" className="h-11 w-11" />
          </div>
          <div className="min-w-0">
            <h3 className="k-h2 leading-tight">Degustação gratuita</h3>
            <p className={`k-caption leading-tight ${suave}`}>
              Ativa e desativa a qualquer momento.
            </p>
          </div>
        </div>

        {/* Switch grande */}
        <button
          type="button"
          onClick={toggle}
          role="switch"
          aria-checked={ativo}
          className={`mb-5 flex min-h-12 w-full items-center justify-between gap-3 rounded-k-md border-2 p-4 text-left backdrop-blur transition-[background-color,border-color] duration-kfast hover:brightness-[0.98] ${painel} ${borda} ${foco}`}
        >
          <span className="text-left">
            <span className={`block k-overline ${suave}`}>
              {ativo ? "Premium ligado" : "Premium desligado"}
            </span>
            <span className={`mt-1 block k-body-sm ${suave}`}>
              {ativo
                ? "Todos os benefícios ativos agora."
                : "Toca para experimentar grátis."}
            </span>
          </span>
          <span
            aria-hidden
            className={`relative h-9 w-16 flex-shrink-0 rounded-k-pill border-2 transition-colors duration-kfast ${
              ativo ? "border-k-red-600 bg-k-surface" : "border-k-surface/40 bg-k-scrim/40"
            }`}
          >
            <motion.span
              className={`absolute left-1 top-1 h-6 w-6 rounded-k-pill ${
                ativo ? "bg-k-red-600" : "bg-k-surface"
              }`}
              initial={false}
              animate={{ x: ativo ? 28 : 0 }}
              transition={
                reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 30 }
              }
            />
          </span>
        </button>

        {/* Benefícios ativos */}
        <p className={`mb-2 k-overline ${suave}`}>O que fica ativo</p>
        <ul className="mb-5 space-y-2">
          {BENEFICIOS_ATIVOS.map((b) => (
            <li key={b.txt} className="flex items-start gap-2.5 k-body-sm leading-snug">
              <span
                className={`mt-px grid h-7 w-7 shrink-0 place-items-center rounded-k-sm border ${painel} ${borda}`}
                aria-hidden
              >
                {b.arte ? (
                  <KwendiIcon name={b.arte} className="h-5 w-5" />
                ) : (
                  b.Icone && <b.Icone className="h-4 w-4" strokeWidth={2.5} />
                )}
              </span>
              <span className="pt-0.5">{b.txt}</span>
            </li>
          ))}
        </ul>

        {/* Chat Kwendi IA */}
        {ativo && (
          <button
            type="button"
            onClick={() => navigate("/kwendi-ia")}
            className={`mb-4 flex min-h-12 w-full items-center gap-3 rounded-k-md border-2 p-3 text-left backdrop-blur transition-colors duration-kfast hover:brightness-[0.98] ${painel} ${borda} ${foco}`}
          >
            <MessageCircle className="h-5 w-5 shrink-0" aria-hidden />
            <span className="flex-1 text-left">
              <span className="block k-body-sm font-extrabold">Conversar com Kwendi IA</span>
              <span className={`block k-caption ${suave}`}>Tutor pessoal de Umbundu</span>
            </span>
            <ArrowRight className="h-5 w-5 shrink-0" aria-hidden />
          </button>
        )}

        {/* Em breve */}
        <div className={`rounded-k-md border-2 p-3 ${painelFraco} ${borda}`}>
          <p className={`mb-1.5 k-overline ${suave}`}>Em breve</p>
          <ul className="space-y-1">
            {EM_BREVE.map((t) => (
              <li
                key={t}
                className={`k-caption leading-snug ${suave} before:mr-1.5 before:content-['•'] before:opacity-70`}
              >
                {t}
              </li>
            ))}
          </ul>
        </div>

        <p className={`mt-3 text-center k-caption ${suave}`}>
          Enquanto durar a degustação, aproveita sem limites.
        </p>
      </div>
    </motion.div>
  );
};

export default PremiumSwitchCard;
