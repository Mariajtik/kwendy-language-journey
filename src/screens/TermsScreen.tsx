/**
 * TermsScreen — public Terms of Use page.
 * Public, no-login route to satisfy homepage/policy verification.
 */
import { TERMOS } from "@/data/legal";
import LegalPage from "@/components/legal/LegalPage";
import RouteSeo from "@/components/seo/RouteSeo";

const TermsScreen = () => (
  <>
    <RouteSeo
      title="Termos de Uso — Kwendi"
      description="Termos de Uso da aplicação Kwendi para aprender Umbundu."
      path="/terms"
    />
    <LegalPage doc={TERMOS} outro={{ path: "/privacy", rotulo: "Privacidade" }} />
  </>
);

export default TermsScreen;
