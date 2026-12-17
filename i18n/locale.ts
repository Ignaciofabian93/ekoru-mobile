import { LANGUAGES_BY_COUNTRY } from "@/constants/language-data";
import {
  DEFAULT_LANGUAGE,
  DEFAULT_LOCALE_BY_LANGUAGE,
  SUPPORTED_LANGUAGES,
  type BaseLanguage,
  type SupportedLanguage,
} from "@/constants/settings";

/**
 * Locale resolution, the same rules as the web app's `i18n/locale.ts`, so a
 * person lands on the same locale in both. Pure: `lib/locale.ts` feeds it the
 * phone's languages and region.
 */

/** Values of the API's GraphQL `Language` enum. */
export type ApiLanguage = "ES" | "EN" | "FR" | "PT";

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

/**
 * The API's `language` argument for an app locale: `es-AR` → `ES`. The API
 * speaks languages, not locales, so never send `i18n.language.toUpperCase()`.
 * Bare codes map too, and anything unrecognised gets the default's language.
 */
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

/**
 * The shipped locale one tag points at, or `null` when its language isn't
 * shipped at all. An exact match wins (`es-AR`); otherwise the language decides
 * and `country` picks the region, so `es` and `es-MX` land on `es-CL`, or on
 * `es-AR` for someone in Argentina.
 */
export function resolveLocale(tag: string, country?: string | null): SupportedLanguage | null {
  const exact = exactLocale(tag);
  if (exact) return exact;
  const language = languageOf(tag);
  return isBaseLanguage(language) ? localeForLanguage(language, country) : null;
}

/**
 * The UI locale for someone, from their language preferences (most preferred
 * first) and, when known, their country:
 *
 *  1. The first preference whose language we ship decides the language. A tag
 *     we ship exactly is used as is (`es-AR`). A bare or unshipped one (`es`,
 *     `es-MX`) takes a more specific preference of the same language listed
 *     after it, else the country's variant, else the language's default.
 *  2. Nothing in the preferences is shipped: the country's first shipped
 *     language (a German phone in Brazil gets `pt-BR`).
 *  3. Otherwise {@link DEFAULT_LANGUAGE}.
 */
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
