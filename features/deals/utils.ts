import type { Tone } from "@/design/tokens";
import { formatDuration } from "@/utils/formatters";
import type { Deal, DealPerspective, P2PStatus } from "./types";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

export const DEAL_TONE: Record<P2PStatus, Tone> = {
  PROPOSED: "amber",
  ACCEPTED: "sage",
  COMPLETED: "emerald",
  DISPUTED: "red",
  EXPIRED: "gray",
  CANCELLED: "gray",
  DECLINED: "red",
};

/** What is left to confirm the delivery: "5 h 20 min", urgent in the last twelve hours; null without a deadline. */
export function timeLeft(deadline?: string | null) {
  const left = deadline ? new Date(deadline).getTime() - Date.now() : NaN;
  if (Number.isNaN(left)) return null;
  return {
    label: formatDuration(Math.floor(left / MINUTE)),
    isUrgent: left < 12 * HOUR,
    isOver: left <= 0,
  };
}

/** Whether it still holds the products it is about. */
export const isOpenDeal = ({ status }: Pick<Deal, "status">): boolean =>
  status === "PROPOSED" || status === "ACCEPTED" || status === "DISPUTED";

/** The side to open first: the one where something waits for the viewer, else the one with more deals. */
export function firstSide({
  buyer,
  seller,
}: Record<DealPerspective, { deals: unknown[]; waiting: number }>): DealPerspective {
  if (buyer.waiting > 0 !== seller.waiting > 0) return seller.waiting > 0 ? "seller" : "buyer";
  return seller.deals.length > buyer.deals.length ? "seller" : "buyer";
}

/** The cash an exchange would take, as the server works it out; null when the prices are close enough. */
export function exchangeCash(theirPrice: number, myPrice: number, threshold: number) {
  const gap = theirPrice - myPrice;
  return Math.abs(gap) >= threshold && gap !== 0 ? { amount: Math.abs(gap), iPay: gap > 0 } : null;
}

/** The cash that evens out an exchange, seen by one of the two; null when there is none. */
export function dealCash(deal: Deal, viewerId: string | null) {
  if (!deal.compensationPayerId || deal.compensationAmount <= 0) return null;
  const iPay = deal.compensationPayerId === viewerId;
  const isSettled = Boolean(deal.compensationSettledAt);
  return {
    amount: deal.compensationAmount,
    iPay,
    isSettled,
    /** Whoever gets the cash says so when they confirm: the server asks for it. */
    needsMyWord: !iPay && !isSettled,
  };
}
