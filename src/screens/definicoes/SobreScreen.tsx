/**
 * SobreScreen — versão, equipa, termos, privacidade e feedback.
 * Todas as ações abrem modais internos; nada de links externos ou emails visíveis.
 */
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import DefHeader from "@/screens/definicoes/_DefHeader";
import { Users, Mail, FileText, Shield, ChevronRight } from "lucide-react";
import KwendiIcon from "@/components/icons/KwendiIcon";
import LegalModal from "@/components/legal/LegalModal";
import FeedbackModal from "@/components/legal/FeedbackModal";
import DevelopersModal from "@/components/legal/DevelopersModal";
import { Card } from "@/components/kwendi/Card";
import { TERMOS, PRIVACIDADE, type LegalDoc } from "@/data/legal";

const SobreScreen = () => {
  const { t } = useTranslation();
  const reduce = useReducedMotion() ?? false;
  const [legalDoc, setLegalDoc] = useState<LegalDoc | null>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [devsOpen, setDevsOpen] = useState(false);

  return (
    <motion.div
      className="app-shell app-shell--reading k-paper-grain"
      style={{ minHeight: "100dvh" }}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      <DefHeader titulo={t("sobre.titulo", "Sobre o Kwendi")} subtitulo={t("sobre.subtitulo", "Versão, créditos e contacto")} />
      <div className="space-y-4 px-4 py-5 pb-32">
        <Card tone="warm" className="p-5 text-center">
          <p className="k-overline text-k-red-700">
            {t("sobre.versao", "KWENDI · v0.1.0 (beta)")}
          </p>
          <h2 className="k-h2 mt-1 text-balance text-k-brown-800">
            {t("sobre.slogan1", "Aprende Umbundu")}{" "}
            {t("sobre.slogan2", "de forma simples e divertida.")}
          </h2>
          <p className="k-body-sm mt-3 text-k-brown-700">
            {t(
              "sobre.descricao",
              "Aplicação educacional para preservar e promover a riqueza linguística e cultural de Angola.",
            )}
          </p>
          <p className="k-caption mt-3 inline-flex items-center gap-1 text-k-brown-700">
            {t("sobre.feitoCom", "Feito com")}{" "}
            <KwendiIcon name="coracao" className="h-4 w-4" />
            {t("sobre.feitoResto", "em Angola.")}
          </p>
        </Card>

        <Card tone="flat" className="overflow-hidden divide-y divide-k-line">
          <ActionRow
            icon={<Users className="h-5 w-5" strokeWidth={2.5} />}
            label={t("sobre.equipaLabel", "Conhece a equipa Kwendi")}
            desc={t("sobre.equipaDesc", "As pessoas que constroem esta viagem.")}
            onClick={() => setDevsOpen(true)}
          />
          <ActionRow
            icon={<Mail className="h-5 w-5" strokeWidth={2.5} />}
            label={t("sobre.feedbackLabel", "Enviar feedback")}
            desc={t("sobre.feedbackDesc", "Fala diretamente com os desenvolvedores.")}
            onClick={() => setFeedbackOpen(true)}
          />
          <ActionRow
            icon={<FileText className="h-5 w-5" strokeWidth={2.5} />}
            label={t("sobre.termos", "Termos de uso")}
            onClick={() => setLegalDoc(TERMOS)}
          />
          <ActionRow
            icon={<Shield className="h-5 w-5" strokeWidth={2.5} />}
            label={t("sobre.privacidade", "Política de privacidade")}
            onClick={() => setLegalDoc(PRIVACIDADE)}
          />
        </Card>

        <p className="k-caption text-center text-k-ink-subtle">
          {t("sobre.rodape", "© 2026 Kwendi · Wakolelepo!")}
        </p>
      </div>

      <LegalModal open={!!legalDoc} onClose={() => setLegalDoc(null)} doc={legalDoc} />
      <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
      <DevelopersModal open={devsOpen} onClose={() => setDevsOpen(false)} />
    </motion.div>
  );
};

const ActionRow = ({
  icon,
  label,
  desc,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  desc?: string;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    className="flex min-h-12 w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-kfast hover:bg-k-paper focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-inset"
  >
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-k-sm bg-k-red-50 text-k-red-700">
      {icon}
    </span>
    <span className="min-w-0 flex-1">
      <span className="block k-body font-extrabold leading-tight text-k-ink">{label}</span>
      {desc && <span className="block k-caption leading-tight text-k-ink-muted">{desc}</span>}
    </span>
    <ChevronRight className="h-4 w-4 shrink-0 text-k-ink-subtle" aria-hidden />
  </button>
);

export default SobreScreen;
