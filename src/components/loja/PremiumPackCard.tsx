/**
 * PremiumPackCard — destaque exclusivo da Loja para o Pacote Premium ($5).
 * Não consome diamantes: regista intenção de compra (lead) em localStorage
 * e mostra a posição do utilizador na fila de interessados.
 */
import { motion, useReducedMotion } from "framer-motion";
import { Flame } from "lucide-react";

const BULLETS = [
  { emoji: "🗓️", txt: "3 meses completos por apenas $5" },
  { emoji: "🔥", txt: "Chama eterna — nunca perdes ofensiva" },
  { emoji: "❤️", txt: "Vidas infinitas — pratica sem parar" },
  { emoji: "⚡", txt: "XP em dobro, para sempre" },
  { emoji: "🎵", txt: "Todas as músicas e histórias desbloqueadas" },
  { emoji: "🧠", txt: "Dicionário IA ilimitado" },
  { emoji: "🇦🇴", txt: "IA Kwendi com sotaque angolano — fala e escrita mais nossa" },
  { emoji: "🌍", txt: "Inglês e espanhol além do português" },
  { emoji: "💬", txt: "Conversa, chama e troca msgs com a IA Kwendi" },
  { emoji: "📸", txt: "Posta com foto na comunidade" },
  { emoji: "🎉", txt: "Acesso a mais eventos exclusivos" },
  { emoji: "📊", txt: "Estatísticas avançadas do teu progresso" },
  { emoji: "👑", txt: "Badge Premium no teu perfil" },
  { emoji: "🚫", txt: "Sem anúncios. Para sempre." },
];

interface Props {
  onInteresse: () => void;
  jaInteressado?: boolean;
}

const PremiumPackCard = ({ onInteresse, jaInteressado = false }: Props) => {
  const reduce = useReducedMotion() ?? false;
  return (
  <motion.div
    initial={reduce ? false : { opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    className="relative col-span-2 overflow-hidden rounded-k-lg bg-k-brown-700 p-5 text-k-surface shadow-k-raised"
  >
    {/* Decorações */}
    <div
      className="absolute -right-10 -top-10 h-40 w-40 rounded-k-pill bg-k-surface/10"
      aria-hidden
    />
    <div
      className="absolute -bottom-16 -left-12 h-48 w-48 rounded-k-pill bg-k-scrim/15"
      aria-hidden
    />

    <div className="relative">
      <div className="mb-3 flex items-center gap-3">
        <div className="grid h-14 w-14 place-items-center rounded-k-md bg-k-orange-500/25 text-k-orange-500 backdrop-blur">
          <Flame className="h-8 w-8" aria-hidden />
        </div>
        <div>
          <p className="k-overline text-k-surface/90">
            EXCLUSIVO · $5 / 3 MESES
          </p>
          <h2 className="k-h2 leading-tight">Pacote Premium</h2>
        </div>
      </div>

      <p className="k-body-sm mb-3 font-bold leading-snug">
        Desbloqueia o teu poder total. <span className="underline">$5 por 3 meses</span> —
        mais controle, mais opções, zero limites. A IA Kwendi ganha
        <b> sotaque angolano</b> — fala e escreve como em Luanda, Huambo, Benguela.
      </p>

      <ul className="mb-4 space-y-2">
        {BULLETS.map((b) => (
          <li
            key={b.txt}
            className="flex items-start gap-2 k-body-sm leading-snug"
          >
            <span className="text-base leading-none" aria-hidden>{b.emoji}</span>
            <span>{b.txt}</span>
          </li>
        ))}
      </ul>

      <div className="mb-2 rounded-k-md border border-k-surface/25 bg-k-surface/15 p-3 backdrop-blur">
        <p className="k-overline text-k-surface/95">
          ⚠️ Importante
        </p>
        <p className="mt-1 k-caption leading-snug">
          Só toca em <b>"Tenho interesse"</b> se realmente compravas agora por
          $5 · 3 meses. Estamos a medir o desejo real do mercado.
        </p>
      </div>

      <div className="mb-3 rounded-k-md border border-k-surface/20 bg-k-surface/10 p-3">
        <p className="k-caption leading-snug">
          💡 $5 dão-te <b>3 meses completos</b> de Premium. Renovação
          opcional, sem cobrança automática.
        </p>
      </div>

      {jaInteressado ? (
        <>
          <motion.button
            type="button"
            onClick={onInteresse}
            whileTap={reduce ? undefined : { scale: 0.98 }}
            className="min-h-12 w-full rounded-k-md border border-k-surface/40 bg-k-surface/15 px-4 py-3 k-body-sm font-extrabold uppercase tracking-wide text-k-surface transition-colors duration-kfast hover:bg-k-surface/25 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-surface"
          >
            Pensei melhor, retirar interesse
          </motion.button>
          <p className="mt-2 text-center k-caption text-k-surface/85">
            Já pertences à família — podes sair quando quiseres.
          </p>
        </>
      ) : (
        <>
          <motion.button
            type="button"
            onClick={onInteresse}
            whileTap={reduce ? undefined : { scale: 0.98 }}
            className="min-h-12 w-full rounded-k-md bg-k-surface px-4 py-3 k-body font-extrabold uppercase tracking-wide text-k-ink shadow-k-rest transition-colors duration-kfast hover:bg-k-paper focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-surface"
          >
            Tenho interesse — 3 meses por $5 🔥
          </motion.button>
          <p className="mt-2 text-center k-caption text-k-surface/85">
            Quanto mais pessoas querem, mais rápido construímos.
          </p>
        </>
      )}
    </div>
  </motion.div>
  );
};

export default PremiumPackCard;
