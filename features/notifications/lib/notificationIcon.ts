import type { Tone } from "@/design/tokens";
import {
  BadgeCheck,
  Bell,
  CalendarCheck,
  CalendarClock,
  CalendarX,
  FileText,
  Handshake,
  LifeBuoy,
  MessageCircle,
  PackageCheck,
  RotateCcw,
  ShieldAlert,
  Truck,
  XCircle,
  type LucideIcon,
} from "lucide-react-native";
import type { NotificationType } from "../types";

interface NotificationLook {
  icon: LucideIcon;
  /** The brand's by default. */
  tone?: Tone;
}

const LOOKS: Partial<Record<NotificationType, NotificationLook>> = {
  MESSAGE_RECEIVED: { icon: MessageCircle },
  SALE_PROPOSAL: { icon: Handshake },
  EXCHANGE_PROPOSAL: { icon: Handshake },
  EXCHANGE_ACCEPTED: { icon: BadgeCheck },
  EXCHANGE_COMPLETED: { icon: BadgeCheck },
  EXCHANGE_DECLINED: { icon: XCircle, tone: "red" },
  EXCHANGE_DISPUTED: { icon: LifeBuoy, tone: "amber" },

  ORDER_RECEIVED: { icon: PackageCheck },
  ORDER_CONFIRMED: { icon: BadgeCheck },
  ORDER_SHIPPED: { icon: Truck, tone: "cyan" },
  ORDER_DELIVERED: { icon: PackageCheck },
  ORDER_CANCELLED: { icon: XCircle, tone: "red" },

  PAYMENT_RECEIVED: { icon: BadgeCheck },
  PAYMENT_FAILED: { icon: XCircle, tone: "red" },
  PAYMENT_REFUNDED: { icon: RotateCcw, tone: "cyan" },

  QUOTATION_REQUEST: { icon: FileText },
  QUOTATION_RECEIVED: { icon: FileText },
  QUOTATION_ACCEPTED: { icon: BadgeCheck },
  QUOTATION_DECLINED: { icon: XCircle, tone: "red" },
  QUOTATION_COMPLETED: { icon: BadgeCheck },

  BOOKING_REQUEST: { icon: CalendarClock },
  BOOKING_CONFIRMED: { icon: CalendarCheck },
  BOOKING_CANCELLED: { icon: CalendarX, tone: "red" },
  BOOKING_COMPLETED: { icon: BadgeCheck },

  SECURITY_LOGIN_ALERT: { icon: ShieldAlert, tone: "amber" },
};

export const notificationIcon = (type: NotificationType): NotificationLook =>
  LOOKS[type] ?? { icon: Bell, tone: "gray" };
