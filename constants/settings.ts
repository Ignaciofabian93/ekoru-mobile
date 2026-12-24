/** The app's locales, the same as the web's; a new one needs its file in every `locales/` folder. */
export const SUPPORTED_LANGUAGES = ["es-CL", "es-AR", "en-US", "en-CA", "fr-CA", "pt-BR"] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: SupportedLanguage = "es-CL";

/** The language half of a locale tag: `es` for `es-CL` and `es-AR` alike. */
export type BaseLanguage = SupportedLanguage extends `${infer L}-${string}` ? L : never;

/** Where a language lands when its region isn't one of ours: `es`, `es-MX`. */
export const DEFAULT_LOCALE_BY_LANGUAGE: Record<BaseLanguage, SupportedLanguage> = {
  es: "es-CL",
  en: "en-US",
  fr: "fr-CA",
  pt: "pt-BR",
};

/** Each locale named in itself, as the language setting lists it. */
const LOCALE_NAMES: Record<SupportedLanguage, string> = {
  "es-CL": "Español (Chile)",
  "es-AR": "Español (Argentina)",
  "en-US": "English (US)",
  "en-CA": "English (Canada)",
  "fr-CA": "Français (Canada)",
  "pt-BR": "Português (Brasil)",
};

export const LANGUAGES_AVAILABLE = SUPPORTED_LANGUAGES.map((code) => ({
  code,
  name: LOCALE_NAMES[code],
}));

export const LANGUAGE_STORAGE_KEY = "app_language";

/** The countries EKORU serves (ISO 3166-1 alpha-2), the same as the web's. */
export const SUPPORTED_COUNTRIES: readonly string[] = ["CL", "CA", "AR", "US"];

export const DEFAULT_COUNTRY = "CL";

/** How many items a list page can hold; the first is the default. */
export const PAGE_SIZES = [12, 24, 48] as const;
