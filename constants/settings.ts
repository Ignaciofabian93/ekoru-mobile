/**
 * UI locales the app ships, as BCP 47 `language-REGION` tags: the same list as
 * the web app's `constants/settings.ts`. Every `locales/` folder keeps one file
 * per locale (`es-CL.json`, `es-AR.json`, …) so wording can follow the country,
 * not just the language.
 *
 * Adding one: append it here and to {@link LOCALE_NAMES}, then give every
 * `locales/` folder its file. The type-check fails on a missing loader entry,
 * and `i18n/locales.test.ts` on a missing file or key.
 */
export const SUPPORTED_LANGUAGES = ["es-CL", "es-AR", "en-US", "en-CA", "fr-CA", "pt-BR"] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: SupportedLanguage = "es-CL";

/** The language half of a locale tag: `es` for `es-CL` and `es-AR` alike. */
export type BaseLanguage = SupportedLanguage extends `${infer L}-${string}` ? L : never;

/**
 * Where a language lands when nothing says which variant to use: a bare `es`,
 * or a region we don't ship yet such as `es-MX`.
 */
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
export const CURRENCY_STORAGE_KEY = "app_currency";
export const PUSH_NOTIFICATIONS_STORAGE_KEY = "app_push_notifications";
