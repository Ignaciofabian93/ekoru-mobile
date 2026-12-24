import { languageOf } from "@/i18n/locale";
import { readingLanguage } from "./formatters";

/** 9990 → "$9.990" in Spanish and "CLP 9,990" in English, as on the web. Chilean pesos unless it says otherwise. */
export function formatPrice(price: number, currency = "CLP"): string {
  const language = languageOf(readingLanguage());
  // The currency's own country, where "$" alone means it; and the plain language, as Android lacks "en-CL"
  const locales = [`${language}-${currency.slice(0, 2)}`, language];
  return new Intl.NumberFormat(locales, { style: "currency", currency, minimumFractionDigits: 0 }).format(
    price,
  );
}
