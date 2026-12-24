import type { PaymentStatus } from "./enums";

export type ShippingMethod = "DELIVERED_TO_HOME" | "IN_HOUSE_PICKUP" | "IN_MID_POINT_PICKUP" | "CARRIER";

export type PaymentProviderId = "WEBPAY" | "KHIPU" | "MERCADOPAGO";

export type ShippingAddressInput = {
  recipientName: string;
  countryId: number;
  regionId: number;
  cityId: number;
  countyId: number;
  street: string;
  reference?: string;
  zipCode?: string;
  phone: string;
};

export type CreateOrderInput = {
  items: { storeProductId: number; quantity: number }[];
  shippingMethod: ShippingMethod;
  shippingAddress?: ShippingAddressInput;
  currency: string;
};

export type CreatePaymentInput = {
  orderId: number;
  provider: PaymentProviderId;
  /** Where the provider sends the buyer back to. */
  returnUrl: string;
};

/** Webpay takes a form with the token; the others, a plain link. */
export type PaymentRedirect =
  | { kind: "WEBPAY_FORM"; url: string; token: string }
  | { kind: "EXTERNAL"; url: string };

/** A payment that has started, and where the buyer makes it. */
export type PaymentHandoff = {
  paymentId: string;
  redirect: PaymentRedirect;
};

export type PaymentResult = {
  status: PaymentStatus;
  amount: number;
  orderId: number | null;
  /** Instead of `orderId`, when it pays an accepted service quote. */
  quotationId?: number | null;
};
