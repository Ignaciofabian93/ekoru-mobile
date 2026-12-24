const FORMATS = {
  /** oct */
  month: { month: "short" },
  /** octubre */
  monthName: { month: "long" },
  /** O */
  monthInitial: { month: "narrow" },
  /** 12 oct */
  short: { day: "numeric", month: "short" },
  /** 12 oct 2026 */
  medium: { day: "numeric", month: "short", year: "numeric" },
  /** 12 de octubre de 2026 */
  long: { day: "numeric", month: "long", year: "numeric" },
  /** 14:05 */
  time: { hour: "2-digit", minute: "2-digit" },
} as const satisfies Record<string, Intl.DateTimeFormatOptions>;

type DateFormat = keyof typeof FORMATS;

/** A bare "YYYY-MM-DD" is a local day, not midnight in UTC. */
export const toDate = (value: string | number | Date): Date =>
  new Date(typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);

/** The local day as "YYYY-MM-DD". */
export const toDateInput = (date: Date): string =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, "0")).join("-");

/** A date in the reader's language; empty for a missing or invalid one. */
export function formatDate(
  value: string | number | Date | null | undefined,
  language: string,
  format: DateFormat = "medium",
  timeZone?: string,
): string {
  if (value === null || value === undefined) return "";
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(language, { ...FORMATS[format], timeZone }).format(date);
}
