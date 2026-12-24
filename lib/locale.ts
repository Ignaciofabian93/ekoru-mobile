import { getLocales } from "expo-localization";

import { LANGUAGE_STORAGE_KEY, type SupportedLanguage } from "@/constants/settings";
import { negotiateLocale, resolveLocale } from "@/i18n/locale";
import { storageGet, storageSet } from "@/lib/storage";

/** The stored locale, else the phone's; it is saved, so later launches keep it. */
function resolveLanguage(): SupportedLanguage {
  const deviceLocales = getLocales();
  const country = deviceLocales[0]?.regionCode;

  const stored = storageGet<string>(LANGUAGE_STORAGE_KEY);
  const resolved =
    (typeof stored === "string" ? resolveLocale(stored, country) : null) ??
    negotiateLocale(
      deviceLocales.map((locale) => locale.languageTag),
      country,
    );

  if (resolved !== stored) storageSet(LANGUAGE_STORAGE_KEY, resolved);
  return resolved;
}

/** Worked out once, before the first render. */
export const appLanguage: SupportedLanguage = resolveLanguage();
