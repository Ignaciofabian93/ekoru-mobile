import { DEFAULT_LANGUAGE } from "@/constants/settings";
import i18n from "i18next";

/** The language being read, for what is written outside a component. */
export const readingLanguage = (): string => i18n.language || DEFAULT_LANGUAGE;

/** Trimmed text, or `null` when blank, so callers can fall back with `??`. */
export const cleanText = (value?: string | null): string | null => value?.trim() || null;

/** "Ana Pérez" → "AP"; one word → its first two letters. */
export function formatInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

/** Whole numbers as they are, anything else with one decimal: in Spanish, 1240 → "1.240" and 2.46 → "2,5". */
export function formatNumber(value: number): string {
  const digits = Number.isInteger(value) ? 0 : 1;
  return value.toLocaleString(readingLanguage(), {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/** A weight or a size, as exact as it was typed: in Spanish, 0.45 → "0,45". */
export const formatMeasure = (value: number): string =>
  value.toLocaleString(readingLanguage(), { maximumFractionDigits: 3 });

/** A duration in minutes as "45 min", "4 h" or "1 h 30 min". */
export function formatDuration(minutes: number): string {
  const total = Math.round(minutes);
  if (total < 60) return `${total} min`;
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}
