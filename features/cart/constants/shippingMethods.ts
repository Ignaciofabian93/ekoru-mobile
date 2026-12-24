import { isFeatureEnabled, type FeatureKey } from "@/constants/features";
import type { PaymentProviderId, ShippingMethod } from "@/types/checkout";
import {
  Building2,
  CreditCard,
  Home,
  MapPin,
  Store,
  Truck,
  Wallet,
  type LucideIcon,
} from "lucide-react-native";

interface ShippingMethodMeta {
  id: ShippingMethod;
  icon: LucideIcon;
  /** The buyer has to give a delivery address. */
  requiresAddress: boolean;
  /** It is paid online; a mid-point is settled by message. */
  payable: boolean;
  /** The switch it waits for. */
  feature?: FeatureKey;
}

/** The backend's four methods, as in the web's `features/cart/constants/shippingMethods.ts`. */
export const SHIPPING_METHODS: ShippingMethodMeta[] = [
  { id: "IN_HOUSE_PICKUP", icon: Store, requiresAddress: false, payable: true },
  { id: "IN_MID_POINT_PICKUP", icon: MapPin, requiresAddress: false, payable: false },
  { id: "DELIVERED_TO_HOME", icon: Home, requiresAddress: true, payable: true, feature: "homeDelivery" },
  { id: "CARRIER", icon: Truck, requiresAddress: true, payable: true, feature: "courierShipping" },
];

export const isComingSoon = ({ feature }: ShippingMethodMeta): boolean =>
  feature !== undefined && !isFeatureEnabled(feature);

/** The others are listed, so the buyer knows they exist, but can't be picked. */
export const isSelectable = (method: ShippingMethodMeta): boolean => method.payable && !isComingSoon(method);

/** Whether the seller sends such an order, instead of handing it over. */
export const isSent = (methodId: string): boolean =>
  SHIPPING_METHODS.some(
    (method) => method.id === methodId && method.requiresAddress && !isComingSoon(method),
  );

/** Charged for home delivery until the seller's own policy is exposed. */
export const HOME_DELIVERY_FLAT_RATE_CLP = 3990;

interface PaymentProviderMeta {
  id: PaymentProviderId;
  icon: LucideIcon;
  /** Turning one on also needs it in the transactions `PAYMENT_PROVIDERS`. */
  enabled: boolean;
}

const ALL_PAYMENT_PROVIDERS: PaymentProviderMeta[] = [
  { id: "MERCADOPAGO", icon: Wallet, enabled: true },
  { id: "WEBPAY", icon: CreditCard, enabled: false },
  { id: "KHIPU", icon: Building2, enabled: false },
];

export const PAYMENT_PROVIDERS = ALL_PAYMENT_PROVIDERS.filter(({ enabled }) => enabled);

/** For quotes, memberships and retried orders, which don't ask. */
export const DEFAULT_PAYMENT_PROVIDER: PaymentProviderId = PAYMENT_PROVIDERS[0]?.id ?? "MERCADOPAGO";
