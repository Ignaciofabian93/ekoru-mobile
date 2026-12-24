import { CREATE_ORDER, CREATE_PAYMENT } from "@/graphql/checkout/mutations";
import useAppRouter from "@/hooks/useAppRouter";
import useStepBack from "@/hooks/useStepBack";
import { errorMessage } from "@/lib/errors";
import { logger } from "@/lib/logger";
import { showError } from "@/lib/toast";
import { useCartGroups } from "@/store/useCartStore";
import type {
  CreateOrderInput,
  CreatePaymentInput,
  PaymentHandoff,
  PaymentProviderId,
  ShippingAddressInput,
  ShippingMethod,
} from "@/types/checkout";
import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { useMutation } from "@apollo/client/react";
import { useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  HOME_DELIVERY_FLAT_RATE_CLP,
  isSelectable,
  PAYMENT_PROVIDERS,
  SHIPPING_METHODS,
} from "../constants/shippingMethods";
import { NAMESPACE } from "../i18n";
import { openPaymentHandoff, paymentReturnUrl } from "../utils/paymentHandoff";

export const CHECKOUT_STEPS = ["shipping", "payment", "review"] as const;

const SELECTABLE_METHODS = SHIPPING_METHODS.filter(isSelectable);

/** The only option on offer is chosen for the buyer. */
const onlyOption = <T extends { id: string }>(options: T[]): T["id"] | null =>
  options.length === 1 ? options[0].id : null;

export type AddressDraft = { [K in keyof ShippingAddressInput]?: ShippingAddressInput[K] | null };

const REQUIRED_ADDRESS: (keyof AddressDraft)[] = [
  "recipientName",
  "countryId",
  "regionId",
  "cityId",
  "countyId",
  "street",
  "phone",
];

/** Orders and pays one seller's part of the cart, named by `?g=<group id>`. */
export default function useCheckout() {
  const { t } = useTranslation(NAMESPACE);
  const { replace } = useAppRouter();
  const { g: groupId } = useLocalSearchParams<{ g?: string }>();
  const groups = useCartGroups();
  // A missing or old id falls back to the first seller, so checkout never dead-ends.
  const group = groups.find(({ id }) => id === groupId) ?? groups[0] ?? null;

  const [stepIndex, setStepIndex] = useState(0);
  const [methodId, setMethodId] = useState<ShippingMethod | null>(() => onlyOption(SELECTABLE_METHODS));
  const [address, setAddress] = useState<AddressDraft>({});
  const [provider, setProvider] = useState<PaymentProviderId | null>(() => onlyOption(PAYMENT_PROVIDERS));
  const [isPaying, setIsPaying] = useState(false);
  const placed = useRef<{ input: string; id: number } | null>(null);

  const [createOrder] = useMutation<{ createOrder: { id: number } }, { input: CreateOrderInput }>(
    CREATE_ORDER,
  );
  const [createPayment] = useMutation<{ createPayment: PaymentHandoff }, { input: CreatePaymentInput }>(
    CREATE_PAYMENT,
  );

  const step = CHECKOUT_STEPS[stepIndex];
  const method = SELECTABLE_METHODS.find(({ id }) => id === methodId);
  const requiresAddress = method?.requiresAddress ?? false;
  const subtotal = group?.subtotal ?? 0;
  const shippingCost = requiresAddress ? HOME_DELIVERY_FLAT_RATE_CLP : 0;

  const shippingError = (): string | null => {
    if (!method) return t("checkout.errors.missingShipping");
    const isComplete = REQUIRED_ADDRESS.every((key) => address[key]);
    return requiresAddress && !isComplete ? t("checkout.errors.missingAddress") : null;
  };
  const paymentError = (): string | null => (provider ? null : t("checkout.errors.missingPayment"));

  const next = () => {
    const error = step === "shipping" ? shippingError() : step === "payment" ? paymentError() : null;
    if (error) showError({ title: error });
    else setStepIndex((index) => Math.min(index + 1, CHECKOUT_STEPS.length - 1));
  };

  const back = () => {
    if (!isPaying) setStepIndex((index) => Math.max(index - 1, 0));
  };
  useStepBack(stepIndex > 0, back);

  /** The order to pay: another try reuses it, as each one made notifies the seller. */
  const placeOrder = async (input: CreateOrderInput): Promise<number> => {
    const asked = JSON.stringify(input);
    if (placed.current?.input === asked) return placed.current.id;
    const { data } = await createOrder({ variables: { input } });
    if (!data?.createOrder) throw new Error("The order came back empty");
    const id = Number(data.createOrder.id);
    placed.current = { input: asked, id };
    return id;
  };

  const pay = async () => {
    const error = shippingError() ?? paymentError();
    if (error) showError({ title: error });
    if (error || !group || !methodId || !provider) return;

    setIsPaying(true);
    try {
      const orderId = await placeOrder({
        items: group.items.map(({ productId, quantity }) => ({ storeProductId: productId, quantity })),
        shippingMethod: methodId,
        shippingAddress: requiresAddress ? (address as ShippingAddressInput) : undefined,
        currency: "CLP",
      });

      const { data: paymentData } = await createPayment({
        variables: { input: { orderId, provider, returnUrl: paymentReturnUrl(provider) } },
      });
      const payment = paymentData?.createPayment;
      if (!payment) throw new Error("The payment came back empty");

      await openPaymentHandoff(payment.redirect);

      // A closed browser never means "paid": the confirmation screen asks the backend.
      const params = { paymentId: payment.paymentId, orderId: String(orderId), group: group.id };
      replace({ pathname: "/(cart)/confirmation", params }, () => setIsPaying(false));
    } catch (err) {
      logger.error("[Checkout] payment failed:", err);
      // Refused, e.g. because the order expired: the next try makes another.
      if (CombinedGraphQLErrors.is(err)) placed.current = null;
      showError({
        title: t("confirmation.title.FAILED"),
        message: errorMessage(err, t("checkout.errors.createPaymentFailed")),
      });
      setIsPaying(false);
    }
  };

  return {
    group,
    step,
    stepIndex,
    isLastStep: stepIndex === CHECKOUT_STEPS.length - 1,
    next,
    back,
    methodId,
    setMethodId,
    requiresAddress,
    address,
    updateAddress: (patch: AddressDraft) => setAddress((prev) => ({ ...prev, ...patch })),
    provider,
    setProvider,
    subtotal,
    shippingCost,
    total: subtotal + shippingCost,
    isPaying,
    pay,
  };
}
