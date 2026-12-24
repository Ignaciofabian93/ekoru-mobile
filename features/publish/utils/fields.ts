/** Lists longer than this stop being read. */
const MAX_ITEMS = 10;

/** Only the digits of what was typed. */
export const toDigits = (text: string) => text.replace(/\D/g, "");

/** The same with decimals; phones in Spanish type a comma. */
export function toDecimal(text: string): string {
  const [whole, ...rest] = text
    .replace(/,/g, ".")
    .replace(/[^\d.]/g, "")
    .split(".");
  return rest.length > 0 ? `${whole}.${rest.join("")}` : whole;
}

/** A share of the whole, up to 100. */
export const toPercentage = (text: string) => (Number(toDecimal(text)) > 100 ? "100" : toDecimal(text));

/** The number in a field, or null when it is empty. */
export function toNumber(text: string): number | null {
  const number = parseFloat(text);
  return Number.isNaN(number) ? null : number;
}

/** The same for what can't be zero, such as a weight. */
export const toPositive = (text: string) => toNumber(text) || null;

export const toText = (value?: number | string | null) => (value == null ? "" : String(value));

export const orNull = (text: string) => text.trim() || null;

export const isFilled = (text: string) => text.trim().length > 0;

/** "Vegano, algodón" as a list, without repeats. */
export function toList(text: string, separator: "," | "\n" = ","): string[] {
  const items = new Map<string, string>();
  for (const item of text.split(separator).map((part) => part.trim())) {
    if (item && !items.has(item.toLowerCase())) items.set(item.toLowerCase(), item);
  }
  return [...items.values()].slice(0, MAX_ITEMS);
}
