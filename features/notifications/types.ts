/** The types EKORU sends today; a new one is a plain string and gets the generic icon. */
export type NotificationType =
  | "SALE_PROPOSAL"
  | "EXCHANGE_PROPOSAL"
  | "EXCHANGE_ACCEPTED"
  | "EXCHANGE_DECLINED"
  | "EXCHANGE_COMPLETED"
  | "EXCHANGE_DISPUTED"
  | "ORDER_RECEIVED"
  | "ORDER_CONFIRMED"
  | "ORDER_SHIPPED"
  | "ORDER_DELIVERED"
  | "ORDER_CANCELLED"
  | "PAYMENT_RECEIVED"
  | "PAYMENT_FAILED"
  | "PAYMENT_REFUNDED"
  | "QUOTATION_REQUEST"
  | "QUOTATION_RECEIVED"
  | "QUOTATION_ACCEPTED"
  | "QUOTATION_DECLINED"
  | "QUOTATION_COMPLETED"
  | "BOOKING_REQUEST"
  | "BOOKING_CONFIRMED"
  | "BOOKING_CANCELLED"
  | "BOOKING_COMPLETED"
  | "SECURITY_LOGIN_ALERT"
  | "MESSAGE_RECEIVED"
  | (string & {});

export interface AppNotification {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  /** The order, deal or conversation it is about. */
  relatedId?: string | null;
  /** The page of the web about it. */
  actionUrl?: string | null;
  createdAt: string;
}
