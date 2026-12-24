import type { Tone } from "@/design/tokens";
import type { CatalogNode } from "@/hooks/useCatalog";
import { formatNumber } from "@/utils/formatters";
import { Droplets, Leaf, type LucideIcon } from "lucide-react-native";

interface Saving {
  co2SavingsKG: number;
  waterSavingsLT: number;
}

export interface ImpactCategory extends Saving {
  productCategoryId?: number | null;
  categoryName?: string | null;
  itemCount: number;
}

export interface ImpactMonth extends Saving {
  /** 1 to 12. */
  month: number;
}

export interface ImpactItem {
  productName?: string | null;
  kind: "SALE" | "EXCHANGE";
  role: "BUYER" | "SELLER";
  co2SavingsKG: number;
  occurredAt: string;
}

export interface ImpactYear {
  year: number;
  totalCo2SavingsKG: number;
  totalWaterSavingsLT: number;
  totalItems: number;
  salesCount: number;
  exchangesCount: number;
  /** "The same as planting 2 trees", as the admin words it. */
  co2Messages: string[];
  waterMessages: string[];
  byCategory: ImpactCategory[];
  topItems: ImpactItem[];
}

export type Metric = "co2" | "water";

export const METRICS = {
  co2: {
    icon: Leaf,
    tone: "sage",
    total: "totalCo2SavingsKG",
    saved: "co2SavingsKG",
    messages: "co2Messages",
  },
  water: {
    icon: Droplets,
    tone: "cyan",
    total: "totalWaterSavingsLT",
    saved: "waterSavingsLT",
    messages: "waterMessages",
  },
} as const satisfies Record<
  Metric,
  {
    icon: LucideIcon;
    tone: Tone;
    total: keyof ImpactYear;
    saved: keyof Saving;
    messages: keyof ImpactYear;
  }
>;

export const METRIC_NAMES = Object.keys(METRICS) as Metric[];

/** "148,4 kg" of CO₂ or "3.820 L" of water, where a fraction would be noise. */
export const formatSaving = (metric: Metric, amount: number): string =>
  metric === "co2" ? `${formatNumber(amount)} kg` : `${formatNumber(Math.round(amount))} L`;

/** The years to choose from, newest first; the current one is always there. */
export const impactYears = (recorded: number[], current: number): number[] =>
  [...new Set([current, ...recorded])].sort((a, b) => b - a);

/** The names of the product categories by id, for the impact saved without them. */
export const productCategoryNames = (departments: CatalogNode[]) =>
  new Map(
    departments
      .flatMap(({ children = [] }) => children)
      .flatMap(({ children = [] }) => children)
      .map(({ id, name }) => [id, name]),
  );

/** What each one saved, and the length of its bar against the highest. */
export function savingBars<T extends Saving>(rows: T[], metric: Metric) {
  const { saved } = METRICS[metric];
  const highest = Math.max(0, ...rows.map((row) => row[saved]));
  return rows.map((row) => ({
    ...row,
    amount: row[saved],
    percent: highest > 0 ? (row[saved] / highest) * 100 : 0,
  }));
}
