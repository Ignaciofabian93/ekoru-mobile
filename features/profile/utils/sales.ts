import { isSent } from "@/features/cart/constants/shippingMethods";
import type { SellerLike } from "@/types/user";
import { orderStage, type Order } from "./orders";

/** Its places are ids; `usePlaceNames` names them. */
export interface SaleAddress {
  recipientName: string;
  phone: string;
  countryId: number;
  regionId: number;
  cityId: number;
  countyId: number;
  street: string;
  reference?: string | null;
}

export interface SaleOrder extends Order {
  shippingMethod: string;
  shippingAddress?: SaleAddress | null;
  buyer?: SellerLike;
}

/** "toDeliver" is what the seller has to act on. */
export const SALES_FILTERS = {
  toDeliver: { status: "PAID", stage: "PREPARING" },
  shipped: { status: "PAID", stage: "SHIPPED" },
  delivered: { status: "PAID", stage: "DELIVERED" },
  pending: { status: "PENDING_PAYMENT" },
  canceled: { status: "CANCELED" },
  all: {},
} as const;

export type SalesFilter = keyof typeof SALES_FILTERS;

export type SaleMove = "SHIPPED" | "DELIVERED";

/** What the seller does next with a paid order: send it, or hand it over; null when nothing is left. */
export function nextMove(order: SaleOrder): SaleMove | null {
  if (order.status !== "PAID") return null;
  const stage = orderStage(order);
  if (stage === "PREPARING" && isSent(order.shippingMethod)) return "SHIPPED";
  return stage === "PREPARING" || stage === "SHIPPED" ? "DELIVERED" : null;
}
