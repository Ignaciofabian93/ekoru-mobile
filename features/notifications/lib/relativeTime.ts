import { formatDate } from "@/utils/formatDate";
import type { TFunction } from "i18next";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;

const UNITS = [
  ["weeks", WEEK],
  ["days", DAY],
  ["hours", HOUR],
  ["minutes", MINUTE],
] as const;

/** "2 h ago"; from four weeks on, the date. */
export function relativeTime(iso: string, t: TFunction, language: string): string {
  // The server's clock can be ahead of this one.
  const elapsed = Math.max(0, Date.now() - new Date(iso).getTime());
  if (!(elapsed < 4 * WEEK)) return formatDate(iso, language);
  const unit = UNITS.find(([, length]) => elapsed >= length);
  return unit ? t(`time.${unit[0]}`, { count: Math.floor(elapsed / unit[1]) }) : t("time.now");
}
