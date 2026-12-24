import type { Tone } from "@/design/tokens";
import type { BusinessSubscriptionPlan, PersonSubscriptionPlan } from "@/types/enums";

export type PlanKey = PersonSubscriptionPlan | BusinessSubscriptionPlan;

/** The plan of whoever isn't paying for another. */
export const FREE_PLAN: PlanKey = "FREEMIUM";

/** Lowest first; the catalogue of people has no STARTUP or EXPERT. */
const PLAN_ORDER: PlanKey[] = [FREE_PLAN, "STARTUP", "BASIC", "ADVANCED", "EXPERT"];

export const PLAN_TONE: Record<PlanKey, Tone> = {
  FREEMIUM: "slate",
  BASIC: "cyan",
  ADVANCED: "lime",
  STARTUP: "violet",
  EXPERT: "amber",
};

/** A row of the catalogue: one plan for a number of months. */
export interface Membership {
  id: number;
  membershipType: PlanKey;
  durationMonths: number;
  /** Null without a price in the seller's country. */
  pricing: { price: number; currency: string } | null;
  translation: { name: string; description: string[] } | null;
}

/** What a number of months of a plan costs, paid once. */
export interface PlanTerm {
  /** Id of the membership to pay for. */
  id: number;
  months: number;
  price: number;
  currency: string;
}

export interface Plan {
  key: PlanKey;
  label: string;
  features: string[];
  /** Shortest first; empty when it isn't sold in the seller's country. */
  terms: PlanTerm[];
}

/** The catalogue by plan, lowest first. `nameOf` covers the languages it isn't translated to. */
export const getPlans = (memberships: Membership[], nameOf: (key: PlanKey) => string): Plan[] =>
  PLAN_ORDER.flatMap((key) => {
    const rows = memberships
      .filter(({ membershipType }) => membershipType === key)
      .sort((a, b) => a.durationMonths - b.durationMonths);
    if (rows.length === 0) return [];

    return {
      key,
      label: rows[0].translation?.name ?? nameOf(key),
      features: rows[0].translation?.description ?? [],
      terms: rows.flatMap(({ id, durationMonths, pricing }) =>
        pricing ? { id, months: durationMonths, price: pricing.price, currency: pricing.currency } : [],
      ),
    };
  });

/** What paying for a plan does to the current one; "wait" until that one ends. */
export type PlanChange = "start" | "extend" | "upgrade" | "wait";

/** The rules of the server, which rejects a lower plan while one runs. Null when there is nothing to buy. */
export const getPlanChange = (
  plan: PlanKey,
  current: { plan: PlanKey; endDate: string | null },
): PlanChange | null => {
  const step = PLAN_ORDER.indexOf(plan) - PLAN_ORDER.indexOf(current.plan);
  if (step < 0) return "wait";
  if (plan === FREE_PLAN) return null;
  if (current.plan === FREE_PLAN) return "start";
  if (step > 0) return "upgrade";
  // A plan without an end has nothing to add to
  return current.endDate ? "extend" : null;
};

/** How much less each month costs than with the shortest term, in percent. */
export const getSaving = ({ price, months }: PlanTerm, [shortest]: PlanTerm[]): number =>
  Math.round((1 - price / months / (shortest.price / shortest.months)) * 100);
