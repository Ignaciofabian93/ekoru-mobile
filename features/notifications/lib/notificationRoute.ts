import { conversationIdFrom, threadRoute } from "@/features/chat/utils";
import type { Href } from "expo-router";
import type { AppNotification, NotificationType } from "../types";

/** Where each type leads; the ones that reach both sides lead to the buyer's or client's. */
const ROUTE_BY_TYPE: Partial<Record<NotificationType, Href>> = {
  SALE_PROPOSAL: "/(deals)?tab=seller",
  EXCHANGE_PROPOSAL: "/(deals)?tab=seller",
  EXCHANGE_ACCEPTED: "/(deals)",
  EXCHANGE_DECLINED: "/(deals)",
  EXCHANGE_COMPLETED: "/(deals)",
  EXCHANGE_DISPUTED: "/(deals)",

  ORDER_RECEIVED: "/(profile)/order-history",
  ORDER_CONFIRMED: "/(profile)/order-history",
  ORDER_SHIPPED: "/(profile)/order-history",
  ORDER_DELIVERED: "/(profile)/order-history",
  ORDER_CANCELLED: "/(profile)/order-history",
  /** Only quotes send it. */
  PAYMENT_RECEIVED: "/(profile)/quotes",
  PAYMENT_FAILED: "/(profile)/order-history",
  PAYMENT_REFUNDED: "/(profile)/order-history",

  QUOTATION_REQUEST: "/(profile)/quotes?tab=received",
  QUOTATION_ACCEPTED: "/(profile)/quotes?tab=received",
  QUOTATION_RECEIVED: "/(profile)/quotes",
  QUOTATION_COMPLETED: "/(profile)/quotes",
  QUOTATION_DECLINED: "/(profile)/quotes",
  BOOKING_REQUEST: "/(profile)/bookings?tab=received",
  BOOKING_CONFIRMED: "/(profile)/bookings",
  BOOKING_COMPLETED: "/(profile)/bookings",
  BOOKING_CANCELLED: "/(profile)/bookings",

  SECURITY_LOGIN_ALERT: "/(profile)/settings",
  MESSAGE_RECEIVED: "/(profile)/messages",
};

/** The web's pages of whoever sells: the link is all that tells their notices from the buyer's. */
const SELLER_PAGES: [page: string, route: Href][] = [
  ["/profile/sales", "/(profile)/sales"],
  ["/profile/quotes?tab=received", "/(profile)/quotes?tab=received"],
  ["/profile/bookings?tab=received", "/(profile)/bookings?tab=received"],
];

/** Where tapping a notification leads; null for the types the app doesn't know. */
export function notificationRoute({
  type,
  relatedId,
  actionUrl,
}: Pick<AppNotification, "type" | "relatedId" | "actionUrl">): Href | null {
  const conversationId = type === "MESSAGE_RECEIVED" ? conversationIdFrom(relatedId) : null;
  if (conversationId) return threadRoute(conversationId);
  const sellerRoute = SELLER_PAGES.find(([page]) => actionUrl?.endsWith(page))?.[1];
  return sellerRoute ?? ROUTE_BY_TYPE[type] ?? null;
}
