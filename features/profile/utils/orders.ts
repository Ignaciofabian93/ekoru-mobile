import type { Tone } from "@/design/tokens";

export type ShippingStage = "PREPARING" | "SHIPPED" | "DELIVERED" | "RETURNED" | "CANCELED";

/** Shipping stages plus the one order state that has no stage yet. */
type OrderStage = ShippingStage | "PENDING_PAYMENT";

export const STAGE_TONE: Record<OrderStage, Tone> = {
  PENDING_PAYMENT: "gray",
  PREPARING: "amber",
  SHIPPED: "sky",
  DELIVERED: "emerald",
  RETURNED: "red",
  CANCELED: "red",
};

/** It has one or the other, by the catalog it came from. */
interface OrderLine {
  id: string;
  quantity: number;
  product?: { name: string } | null;
  storeProduct?: { id: number; name: string } | null;
}

/** What the buyer and the seller both see of an order. */
export interface Order {
  id: string;
  status: "PENDING_PAYMENT" | "PAID" | "CANCELED" | "REFUNDED";
  total: number;
  createdAt: string;
  shippingStatus?: { status: ShippingStage; trackingInfo?: string | null } | null;
  orderItems?: OrderLine[] | null;
}

export interface BuyerOrder extends Order {
  sellerId: string;
}

/** One status out of two: the payment's while there is something to say, else the shipment's. */
export function orderStage(order: Order): OrderStage {
  if (order.status === "CANCELED" || order.status === "REFUNDED") return "CANCELED";
  if (order.status === "PENDING_PAYMENT") return "PENDING_PAYMENT";
  return order.shippingStatus?.status ?? "PREPARING";
}

export const lineName = (line: OrderLine): string | null =>
  line.product?.name ?? line.storeProduct?.name ?? null;
