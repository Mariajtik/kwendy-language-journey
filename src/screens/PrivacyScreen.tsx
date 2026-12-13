/**
 * PrivacyScreen — public privacy policy page.
 * Public route required by Google OAuth verification. Renders PRIVACIDADE
 * doc from src/data/legal.ts. No login required.
 */
import { PRIVACIDADE } from "@/data/legal";
import LegalPage from "@/components/legal/LegalPage";
import RouteSeo from "@/components/seo/RouteSeo";

const PrivacyScreen = () => (
  <>
    <RouteSeo
      title="Política de Privacidade — Kwendi"
      description="Política de Privacidade do Kwendi: que dados recolhemos, como os usamos e os teus direitos."
      path="/privacy"
    />
    <LegalPage doc={PRIVACIDADE} outro={{ path: "/terms", rotulo: "Termos de Uso" }} />
  </>
);

export default PrivacyScreen;
