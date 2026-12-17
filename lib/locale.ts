import { getLocales } from "expo-localization";

import { LANGUAGE_STORAGE_KEY, type SupportedLanguage } from "@/constants/settings";
import { negotiateLocale, resolveLocale } from "@/i18n/locale";
import { storageGet, storageSet } from "@/lib/storage";

/**
 * Resolves the app locale on startup:
 *
 *  1. A locale stored in MMKV wins: it was picked in Settings, or detected on
 *     an earlier launch. Versions before regional locales stored a bare
 *     language ("es"), which becomes the phone's regional variant of it.
 *  2. Otherwise the phone's languages decide, and its region picks the variant
 *     (see `negotiateLocale`).
 *  3. The result is persisted, so later reads (API headers, queries) get it
 *     synchronously.
 *
 * This is synchronous and runs at module-load time — before the first React
 * render — so the splash screen is still visible when it executes.
 * No flicker, no async wait.
 */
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

/**
 * The resolved app locale for this session.
 * Computed once at module-load time and reused everywhere.
 */
export const appLanguage: SupportedLanguage = resolveLanguage();
