/**
 * PremiumSwitchCard — card exclusivo da tab "Premium" na Loja.
 * Um único switch global (persistido) liga/desliga todos os benefícios
 * viáveis do Pacote Premium. Está em degustação gratuita por tempo
 * indeterminado, portanto sem preço.
 */
import { motion, useReducedMotion } from "framer-motion";
import { Crown, Sparkles, MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { usePremium } from "@/contexts/PremiumContext";

const BENEFICIOS_ATIVOS = [
  { emoji: "❤️", txt: "Vidas infinitas — pratica sem parar" },
  { emoji: "⚡", txt: "XP em dobro para sempre" },
  { emoji: "🔥", txt: "Chama eterna — a tua ofensiva nunca cai" },
  { emoji: "💡", txt: "Dicas ilimitadas nas lições" },
  { emoji: "🎵", txt: "Todas as músicas, histórias e itens de cultura desbloqueados" },
  { emoji: "📸", txt: "Posta com foto na comunidade" },
  { emoji: "👑", txt: "Badge Premium no teu perfil" },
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

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative col-span-2 overflow-hidden rounded-k-lg bg-k-brown-700 p-5 text-k-surface shadow-k-raised"
    >
      <div
        className="absolute -right-10 -top-10 h-40 w-40 rounded-k-pill bg-k-surface/10"
        aria-hidden
      />
      <div
        className="absolute -bottom-16 -left-12 h-48 w-48 rounded-k-pill bg-k-scrim/15"
        aria-hidden
      />

      <div className="relative">
        {/* Faixa de promoção */}
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-k-pill bg-k-surface/20 px-3 py-1.5 k-overline backdrop-blur">
          <Sparkles className="h-4 w-4" aria-hidden />
          Grátis em degustação · tempo indeterminado
        </div>

        <div className="mb-4 flex items-center gap-3">
          <div className="grid h-14 w-14 place-items-center rounded-k-md bg-k-yellow-500/25 text-k-yellow-50 backdrop-blur">
            <Crown className="h-8 w-8" aria-hidden />
          </div>
          <div>
            <h2 className="k-h2 leading-tight">Pacote Premium</h2>
            <p className="k-caption leading-tight text-k-surface/90">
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
          className="mb-4 flex min-h-12 w-full items-center justify-between gap-3 rounded-k-md border border-k-surface/30 bg-k-surface/15 p-4 text-left backdrop-blur transition-colors duration-kfast hover:bg-k-surface/20 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-surface"
        >
          <span className="text-left">
            <span className="block k-overline text-k-surface/90">
              {ativo ? "Premium ligado" : "Premium desligado"}
            </span>
            <span className="mt-1 block k-body-sm text-k-surface/90">
              {ativo
                ? "Todos os benefícios ativos agora."
                : "Toca para experimentar grátis."}
            </span>
          </span>
          <span
            className={`relative h-8 w-14 flex-shrink-0 rounded-k-pill transition-colors duration-kfast ${
              ativo ? "bg-k-surface" : "bg-k-scrim/40"
            }`}
          >
            <span
              className={`absolute left-1 top-1 h-6 w-6 rounded-k-pill shadow-k-rest transition-transform duration-kfast ${
                ativo ? "translate-x-6 bg-k-orange-500" : "translate-x-0 bg-k-surface"
              }`}
            />
          </span>
        </button>

        {/* Benefícios ativos */}
        <p className="k-overline mb-2 text-k-surface/90">
          O que fica ativo
        </p>
        <ul className={`mb-4 space-y-2 ${ativo ? "" : "opacity-80"}`}>
          {BENEFICIOS_ATIVOS.map((b) => (
            <li
              key={b.txt}
              className="flex items-start gap-2 k-body-sm leading-snug"
            >
              <span className="text-base leading-none" aria-hidden>{b.emoji}</span>
              <span>{b.txt}</span>
            </li>
          ))}
        </ul>

        {/* Chat Kwendi IA */}
        {ativo && (
          <button
            type="button"
            onClick={() => navigate("/kwendi-ia")}
            className="mb-4 flex min-h-12 w-full items-center gap-3 rounded-k-md border border-k-surface/30 bg-k-surface/15 p-3 text-left backdrop-blur transition-colors duration-kfast hover:bg-k-surface/20 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-surface"
          >
            <MessageCircle className="h-5 w-5" aria-hidden />
            <span className="flex-1 text-left">
              <span className="block k-body-sm font-extrabold">Conversar com Kwendi IA</span>
              <span className="block k-caption text-k-surface/85">Tutor pessoal de Umbundu</span>
            </span>
            <span className="text-lg" aria-hidden>→</span>
          </button>
        )}

        {/* Em breve */}
        <div className="rounded-k-md border border-k-surface/20 bg-k-surface/10 p-3">
          <p className="k-overline mb-1.5 text-k-surface/90">
            Em breve
          </p>
          <ul className="space-y-1">
            {EM_BREVE.map((t) => (
              <li
                key={t}
                className="k-caption leading-snug text-k-surface/85 before:mr-1.5 before:content-['•'] before:opacity-70"
              >
                {t}
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-3 text-center k-caption text-k-surface/85">
          Enquanto durar a degustação, aproveita sem limites.
        </p>
      </div>
    </motion.div>
  );
};

export default PremiumSwitchCard;
