import { registerTranslations } from "@/i18n";
import enCA from "./locales/en-CA.json";
import enUS from "./locales/en-US.json";
import esAR from "./locales/es-AR.json";
import esCL from "./locales/es-CL.json";
import frCA from "./locales/fr-CA.json";
import ptBR from "./locales/pt-BR.json";

const NAMESPACE = "environmentalImpact";

registerTranslations(NAMESPACE, {
  "es-CL": esCL,
  "es-AR": esAR,
  "en-US": enUS,
  "en-CA": enCA,
  "fr-CA": frCA,
  "pt-BR": ptBR,
});

export { NAMESPACE };
