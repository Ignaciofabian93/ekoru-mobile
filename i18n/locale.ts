import { LANGUAGES_BY_COUNTRY } from "@/constants/language-data";
import {
  DEFAULT_LANGUAGE,
  DEFAULT_LOCALE_BY_LANGUAGE,
  SUPPORTED_LANGUAGES,
  type BaseLanguage,
  type SupportedLanguage,
} from "@/constants/settings";

// Same rules as the web's `i18n/locale.ts`; see docs/translations.md.

/** Values of the API's GraphQL `Language` enum. */
type ApiLanguage = "ES" | "EN" | "FR" | "PT";

const API_LANGUAGE: Record<BaseLanguage, ApiLanguage> = {
  es: "ES",
  en: "EN",
  fr: "FR",
  pt: "PT",
};

const BASE_LANGUAGES = new Set<string>(Object.keys(DEFAULT_LOCALE_BY_LANGUAGE));

const isBaseLanguage = (code: string): code is BaseLanguage => BASE_LANGUAGES.has(code);

const DEFAULT_API_LANGUAGE = API_LANGUAGE[DEFAULT_LANGUAGE.split("-")[0] as BaseLanguage];

const LOCALES_BY_LOWERCASE = new Map<string, SupportedLanguage>(
  SUPPORTED_LANGUAGES.map((locale) => [locale.toLowerCase(), locale]),
);

/** Lowercased language half of any tag: `es` for `es-CL`, `ES_ar` or `es`. */
export function languageOf(tag: string): string {
  return tag.trim().split(/[-_]/)[0]?.toLowerCase() ?? "";
}

/** The API speaks languages, not locales: `es-AR` → `ES`. */
export function apiLanguage(tag: string | null | undefined): ApiLanguage {
  const language = languageOf(tag ?? "");
  return isBaseLanguage(language) ? API_LANGUAGE[language] : DEFAULT_API_LANGUAGE;
}

/** The shipped locale a tag names exactly, ignoring case and `_` for `-`. */
function exactLocale(tag: string): SupportedLanguage | null {
  return LOCALES_BY_LOWERCASE.get(tag.trim().replace("_", "-").toLowerCase()) ?? null;
}

/** The country's variant of a language when we ship it, else the language's default. */
function localeForLanguage(language: BaseLanguage, country: string | null | undefined): SupportedLanguage {
  const regional = country ? exactLocale(`${language}-${country}`) : null;
  return regional ?? DEFAULT_LOCALE_BY_LANGUAGE[language];
}

/** The shipped locale a tag points at: `es-MX` is `es-CL`, or `es-AR` for someone in Argentina. */
export function resolveLocale(tag: string, country?: string | null): SupportedLanguage | null {
  const exact = exactLocale(tag);
  if (exact) return exact;
  const language = languageOf(tag);
  return isBaseLanguage(language) ? localeForLanguage(language, country) : null;
}

/** The first preferred language we ship, else one of the country's, else the default. */
export function negotiateLocale(preferences: readonly string[], country?: string | null): SupportedLanguage {
  for (let index = 0; index < preferences.length; index++) {
    const tag = preferences[index];
    const exact = exactLocale(tag);
    if (exact) return exact;

    const language = languageOf(tag);
    if (!isBaseLanguage(language)) continue;

    const variant = preferences
      .slice(index + 1)
      .map(exactLocale)
      .find((locale) => locale !== null && languageOf(locale) === language);
    return variant ?? localeForLanguage(language, country);
  }

  const native = country ? (LANGUAGES_BY_COUNTRY[country.toUpperCase()] ?? []) : [];
  const spoken = native.find(isBaseLanguage);
  return spoken ? localeForLanguage(spoken, country) : DEFAULT_LANGUAGE;
}
