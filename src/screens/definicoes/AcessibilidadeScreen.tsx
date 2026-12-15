/**
 * AcessibilidadeScreen — preferências de acessibilidade.
 *  - Tema claro / escuro
 *  - Fundo branco (desativa o fundo grass da Home)
 *  - Reprodução automática de áudio (padrão: mudo)
 */
import { motion, useReducedMotion } from "framer-motion";
import { Eye, Moon, Volume2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import DefHeader from "@/screens/definicoes/_DefHeader";
import { Card } from "@/components/kwendi/Card";
import { Toggle } from "@/components/kwendi/Toggle";
import { useAcessibilidade } from "@/contexts/AcessibilidadeContext";

type LinhaProps = {
  icon: typeof Eye;
  titulo: string;
  descricao: string;
  valor: boolean;
  onToggle: (v: boolean) => void;
};

const Linha = ({ icon: Icon, titulo, descricao, valor, onToggle }: LinhaProps) => (
  <div className="flex items-start gap-3 px-4 py-4">
    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-k-ink-muted" strokeWidth={2.5} aria-hidden />
    <div className="min-w-0 flex-1">
      <div className="k-body font-extrabold text-k-ink">{titulo}</div>
      <p className="k-caption mt-0.5 leading-relaxed text-k-ink-muted">{descricao}</p>
    </div>
    <Toggle on={valor} onChange={onToggle} label={titulo} />
  </div>
);

const AcessibilidadeScreen = () => {
  const { t } = useTranslation();
  const reduce = useReducedMotion() ?? false;
  const {
    temaEscuro,
    fundoBranco,
    autoPlayAudio,
    setTemaEscuro,
    setFundoBranco,
    setAutoPlayAudio,
  } = useAcessibilidade();

  return (
    <motion.div
      className="app-shell app-shell--reading k-paper-grain"
      style={{ minHeight: "100dvh" }}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      <DefHeader titulo={t("acess.titulo", "Acessibilidade")} subtitulo={t("acess.subtitulo", "Aparência, fundo e áudio")} />
      <main className="px-4 py-5 pb-32">
        <Card tone="flat" className="overflow-hidden divide-y divide-k-line">
          <Linha
            icon={Moon}
            titulo={t("acess.temaTitulo", "Tema escuro")}
            descricao={t("acess.temaDesc", "Muda a app do tema claro para escuro.")}
            valor={temaEscuro}
            onToggle={setTemaEscuro}
          />
          <Linha
            icon={Eye}
            titulo={t("acess.fundoTitulo", "Fundo transparente")}
            descricao={t("acess.fundoDesc", "Substitui o fundo com relva do início por um fundo simples, de acordo ao tema e mais legível.")}
            valor={fundoBranco}
            onToggle={setFundoBranco}
          />
          <Linha
            icon={Volume2}
            titulo={t("acess.audioTitulo", "Reprodução automática de áudio")}
            descricao={t("acess.audioDesc", "Quando desligado, todos os áudios (intros, música do jogo Para Além de Fronteiras, etc.) começam mudos. Ligue para tocar automaticamente.")}
            valor={autoPlayAudio}
            onToggle={setAutoPlayAudio}
          />
        </Card>
      </main>
    </motion.div>
  );
};

export default AcessibilidadeScreen;
