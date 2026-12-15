/**
 * NotificacoesScreen — preferências locais de notificação (UI only).
 */
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import DefHeader from "@/screens/definicoes/_DefHeader";
import { Bell, Users, Mail, Clock } from "lucide-react";
import KwendiIcon from "@/components/icons/KwendiIcon";
import { Button } from "@/components/kwendi/Button";
import { Card } from "@/components/kwendi/Card";
import { Toggle } from "@/components/kwendi/Toggle";
import { pushKey } from "@/lib/backend/mirror";
import {
  cancelDailyReminder,
  isNotificationGranted,
  requestNotificationPermission,
  scheduleDailyReminder,
} from "@/lib/notifications";
import { activarPushRemoto, desactivarPushRemoto, pushSupported } from "@/lib/pushClient";
import { toast } from "@/hooks/use-toast";

const KEY = "kwendi.def.notif";

type Notif = {
  lembretes: boolean;
  ofensiva: boolean;
  comunidade: boolean;
  marketing: boolean;
  horario: string;
};

const DEFAULT: Notif = {
  lembretes: true,
  ofensiva: true,
  comunidade: false,
  marketing: false,
  horario: "19:00",
};

const NotificacoesScreen = () => {
  const { t } = useTranslation();
  const reduce = useReducedMotion() ?? false;
  const [n, setN] = useState<Notif>(DEFAULT);
  const [permissao, setPermissao] = useState<"granted" | "denied" | "default">(
    typeof window !== "undefined" && "Notification" in window
      ? (Notification.permission as "granted" | "denied" | "default")
      : "denied",
  );

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setN({ ...DEFAULT, ...JSON.parse(raw) });
    } catch {
      /* noop */
    }
  }, []);
  useEffect(() => {
    pushKey(KEY, n);
    if (n.lembretes && isNotificationGranted()) {
      scheduleDailyReminder(
        n.horario,
        "Kwendi",
        t("notif.lembreteTexto", "Vamos manter a chama viva? Volta e faz uma lição rápida."),
      );
    } else {
      cancelDailyReminder();
    }
  }, [n, t]);

  // Sincroniza push server-side quando o toggle "ofensiva" muda ou o horário é ajustado.
  useEffect(() => {
    if (!pushSupported()) return;
    const hh = parseInt((n.horario || "20:00").split(":")[0], 10) || 20;
    if (n.ofensiva && permissao === "granted") {
      void activarPushRemoto(hh);
    } else if (!n.ofensiva) {
      void desactivarPushRemoto();
    }
  }, [n.ofensiva, n.horario, permissao]);

  const pedirPermissao = async () => {
    const res = await requestNotificationPermission();
    setPermissao(res);
    if (res === "granted") {
      toast({ title: t("notif.ativadasTitulo", "Notificações ativadas"), description: t("notif.ativadasDesc", "Vais receber os teus lembretes.") });
    } else if (res === "denied") {
      toast({
        title: t("notif.bloqueadasTitulo", "Notificações bloqueadas"),
        description: t("notif.bloqueadasDesc", "Ativa nas definições do teu browser para receber lembretes."),
      });
    }
  };

  const items: { key: keyof Notif; label: string; desc: string; Icon?: typeof Bell; kwendiIcon?: "chamaAcesa" }[] = [
    { key: "lembretes", label: t("notif.lembretesLabel", "Lembretes diários"), desc: t("notif.lembretesDesc", "Empurra-te a praticar todos os dias."), Icon: Bell },
    { key: "ofensiva",  label: t("notif.ofensivaLabel", "Ofensiva em risco"), desc: t("notif.ofensivaDesc", "Avisa-te antes da chama apagar."), kwendiIcon: "chamaAcesa" },
    { key: "comunidade",label: t("notif.comunidadeLabel", "Comunidade"), desc: t("notif.comunidadeDesc", "Comentários e respostas no teu feed."), Icon: Users },
    { key: "marketing", label: t("notif.marketingLabel", "E-mail marketing"), desc: t("notif.marketingDesc", "Novidades e promoções por e-mail."), Icon: Mail },
  ];

  return (
    <motion.div
      className="app-shell app-shell--reading k-paper-grain"
      style={{ minHeight: "100dvh" }}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      <DefHeader titulo={t("notif.titulo", "Notificações")} subtitulo={t("notif.subtitulo", "Como queres que te avisemos")} />
      <div className="space-y-3 px-4 py-5 pb-32">
        {permissao !== "granted" && (
          <Button block onClick={pedirPermissao}>
            {permissao === "denied"
              ? t("notif.bloqueadas", "Notificações bloqueadas — ativa no browser")
              : t("notif.ativar", "Ativar notificações")}
          </Button>
        )}
        {items.map(({ key, label, desc, Icon, kwendiIcon }) => (
          <Card key={key} tone="flat" className="flex items-start gap-3 p-4">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-k-sm bg-k-red-50 text-k-red-700">
              {kwendiIcon ? (
                <KwendiIcon name={kwendiIcon} className="h-6 w-6" />
              ) : Icon ? (
                <Icon className="h-5 w-5" strokeWidth={2.5} aria-hidden />
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              <p className="k-body font-extrabold leading-tight text-k-ink">{label}</p>
              <p className="k-caption mt-0.5 leading-snug text-k-ink-muted">{desc}</p>
            </div>
            <Toggle
              on={!!n[key]}
              onChange={(v) => setN({ ...n, [key]: v as never })}
              label={label}
            />
          </Card>
        ))}

        <Card tone="flat" className="flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-k-sm bg-k-yellow-50 text-k-yellow-700">
            <Clock className="h-5 w-5" strokeWidth={2.5} aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <p className="k-body font-extrabold leading-tight text-k-ink">{t("notif.horarioLabel", "Horário do lembrete")}</p>
            <p className="k-caption text-k-ink-muted">{t("notif.horarioDesc", "Hora a que te lembramos.")}</p>
          </div>
          <div className="w-28 shrink-0">
            <input
              type="time"
              value={n.horario}
              onChange={(e) => setN({ ...n, horario: e.target.value })}
              aria-label={t("notif.horarioLabel", "Horário do lembrete")}
              className="input-duo"
            />
          </div>
        </Card>
      </div>
    </motion.div>
  );
};

export default NotificacoesScreen;
