import type { TFunction } from "i18next";

const DAY_MS = 86_400_000;
const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

/** "3 meses": how long ago they joined. */
export function memberFor(createdAt: string, t: TFunction): string {
  const days = Math.max(1, Math.floor((Date.now() - new Date(createdAt).getTime()) / DAY_MS));
  if (days < 30) return t("memberFor.days", { count: days });
  const months = Math.floor(days / 30);
  if (months < 12) return t("memberFor.months", { count: months });
  return t("memberFor.years", { count: Math.floor(months / 12) });
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "mon" → "Lunes"; a key that isn't an English day stays as it came. */
function dayName(key: string, language: string): string {
  const index = WEEKDAYS.indexOf(key.slice(0, 3).toLowerCase());
  if (index < 0) return capitalize(key);
  // The 1st of January 2024 was a Monday
  const date = new Date(2024, 0, 1 + index);
  return capitalize(new Intl.DateTimeFormat(language, { weekday: "long" }).format(date));
}

/** The API doesn't fix the shape: a text ("9-18") or an object with the opening and closing times. */
function hoursText(value: unknown): string | null {
  if (typeof value === "string") return value.trim() || null;
  if (!value || typeof value !== "object") return null;
  const hours = value as Record<string, unknown>;
  if (hours.closed === true || hours.isClosed === true) return null;
  const open = hours.open ?? hours.from ?? hours.start ?? hours.opening;
  const close = hours.close ?? hours.to ?? hours.end ?? hours.closing;
  return open && close ? `${String(open)} – ${String(close)}` : null;
}

/** The opening hours from Monday to Sunday; `closed` is what the days without any say. */
export function openingHours(hours: unknown, language: string, closed: string) {
  if (!hours || typeof hours !== "object" || Array.isArray(hours)) return [];
  const order = ([key]: [string, unknown]) => {
    const index = WEEKDAYS.indexOf(key.slice(0, 3).toLowerCase());
    return index < 0 ? WEEKDAYS.length : index;
  };
  return Object.entries(hours)
    .sort((a, b) => order(a) - order(b))
    .map(([key, value]) => ({ label: dayName(key, language), value: hoursText(value) ?? closed }));
}
