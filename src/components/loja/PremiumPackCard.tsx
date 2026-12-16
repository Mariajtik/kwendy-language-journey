/**
 * PremiumPackCard — destaque exclusivo da Loja para o Pacote Premium ($5).
 * Não consome diamantes: regista intenção de compra (lead) em localStorage
 * e mostra a posição do utilizador na fila de interessados.
 * Gradiente laranja antigo com texto escuro (AA); ícones reais em vez de emoji.
 */
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  Ban,
  BarChart3,
  Brain,
  CalendarDays,
  Camera,
  Crown,
  Flame,
  Heart,
  Info,
  Languages,
  MessageCircle,
  MessagesSquare,
  Music,
  PartyPopper,
  Zap,
  type LucideIcon,
} from "lucide-react";

const FUNDO =
  "linear-gradient(135deg, hsl(28 92% 50%) 0%, hsl(35 94% 51%) 55%, hsl(45 96% 53%) 100%)";

const BULLETS: { Icone: LucideIcon; txt: string }[] = [
  { Icone: CalendarDays, txt: "3 meses completos por apenas $5" },
  { Icone: Flame, txt: "Chama eterna — nunca perdes ofensiva" },
  { Icone: Heart, txt: "Vidas infinitas — pratica sem parar" },
  { Icone: Zap, txt: "XP em dobro, para sempre" },
  { Icone: Music, txt: "Todas as músicas e histórias desbloqueadas" },
  { Icone: Brain, txt: "Dicionário IA ilimitado" },
  { Icone: MessageCircle, txt: "IA Kwendi com sotaque angolano — fala e escrita mais nossa" },
  { Icone: Languages, txt: "Inglês e espanhol além do português" },
  { Icone: MessagesSquare, txt: "Conversa, chama e troca msgs com a IA Kwendi" },
  { Icone: Camera, txt: "Posta com foto na comunidade" },
  { Icone: PartyPopper, txt: "Acesso a mais eventos exclusivos" },
  { Icone: BarChart3, txt: "Estatísticas avançadas do teu progresso" },
  { Icone: Crown, txt: "Badge Premium no teu perfil" },
  { Icone: Ban, txt: "Sem anúncios. Para sempre." },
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
      transition={{ duration: reduce ? 0 : 0.2 }}
      className="relative col-span-2 overflow-hidden rounded-k-lg border-2 border-k-line p-5 text-k-ink shadow-[0_6px_0_hsl(18_80%_35%)]"
      style={{ background: FUNDO }}
    >
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-k-pill bg-k-surface/15"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-16 -left-12 h-48 w-48 rounded-k-pill bg-k-scrim/10"
        aria-hidden
      />

      <div className="relative">
        <div className="mb-3 flex items-center gap-3">
          <div className="grid h-14 w-14 place-items-center rounded-k-md border-2 border-k-ink/25 bg-k-surface/35 backdrop-blur">
            <Flame className="h-8 w-8" fill="currentColor" strokeWidth={2} aria-hidden />
          </div>
          <div>
            <p className="k-overline font-extrabold">EXCLUSIVO · $5 / 3 MESES</p>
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
            <li key={b.txt} className="flex items-start gap-2 k-body-sm leading-snug">
              <b.Icone className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden />
              <span>{b.txt}</span>
            </li>
          ))}
        </ul>

        <div className="mb-2 rounded-k-md border-2 border-k-ink/25 bg-k-surface/35 p-3 backdrop-blur">
          <p className="flex items-center gap-1.5 k-overline font-extrabold">
            <AlertTriangle className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden />
            Importante
          </p>
          <p className="mt-1 k-caption font-bold leading-snug">
            Só toca em <b>"Tenho interesse"</b> se realmente compravas agora por
            $5 · 3 meses. Estamos a medir o desejo real do mercado.
          </p>
        </div>

        <div className="mb-3 rounded-k-md border-2 border-k-ink/20 bg-k-surface/25 p-3">
          <p className="flex items-start gap-1.5 k-caption font-bold leading-snug">
            <Info className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden />
            <span>
              $5 dão-te <b>3 meses completos</b> de Premium. Renovação opcional, sem
              cobrança automática.
            </span>
          </p>
        </div>

        {jaInteressado ? (
          <>
            <motion.button
              type="button"
              onClick={onInteresse}
              whileTap={reduce ? undefined : { scale: 0.98, y: 2 }}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-k-md border-2 border-k-ink/40 bg-k-surface/25 px-4 k-body-sm font-extrabold uppercase tracking-wide text-k-ink backdrop-blur transition-colors duration-kfast hover:bg-k-surface/40 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-surface"
            >
              Pensei melhor, retirar interesse
            </motion.button>
            <p className="mt-2 text-center k-caption font-bold">
              Já pertences à família — podes sair quando quiseres.
            </p>
          </>
        ) : (
          <>
            <motion.button
              type="button"
              onClick={onInteresse}
              whileTap={reduce ? undefined : { scale: 0.98, y: 2 }}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-k-md bg-k-surface px-4 k-body font-extrabold uppercase tracking-wide text-k-ink shadow-[0_4px_0_hsl(var(--k-scrim))] transition-colors duration-kfast hover:bg-k-paper focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-surface active:translate-y-0.5 active:shadow-none"
            >
              <Flame className="h-5 w-5" strokeWidth={2.5} aria-hidden />
              Tenho interesse — 3 meses por $5
            </motion.button>
            <p className="mt-2 text-center k-caption font-bold">
              Quanto mais pessoas querem, mais rápido construímos.
            </p>
          </>
        )}
      </div>
    </motion.div>
  );
};

export default PremiumPackCard;
