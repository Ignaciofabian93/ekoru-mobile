import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES, type SupportedLanguage } from "@/constants/settings";
import { appLanguage } from "@/lib/locale";

import enCA from "./locales/en-CA.json";
import enUS from "./locales/en-US.json";
import esAR from "./locales/es-AR.json";
import esCL from "./locales/es-CL.json";
import frCA from "./locales/fr-CA.json";
import ptBR from "./locales/pt-BR.json";

i18n.use(initReactI18next).init({
  resources: {
    "es-CL": { translation: esCL },
    "es-AR": { translation: esAR },
    "en-US": { translation: enUS },
    "en-CA": { translation: enCA },
    "fr-CA": { translation: frCA },
    "pt-BR": { translation: ptBR },
  } satisfies Record<SupportedLanguage, { translation: object }>,
  lng: appLanguage,
  fallbackLng: DEFAULT_LANGUAGE,
  // Every locale is complete and there is no bare "es", so don't look for one.
  load: "currentOnly",
  interpolation: {
    escapeValue: false,
  },
  showSupportNotice: false,
});

/**
 * Adds a feature's translations under its namespace. It asks for every
 * supported locale, so one left out fails the type-check.
 */
export function registerTranslations(
  namespace: string,
  translations: Record<SupportedLanguage, object>,
): void {
  for (const locale of SUPPORTED_LANGUAGES) {
    i18n.addResourceBundle(locale, namespace, translations[locale]);
  }
}

export default i18n;
