import { DEFAULT_PAYMENT_PROVIDER } from "@/features/cart/constants/shippingMethods";
import { openPaymentHandoff, paymentReturnUrl } from "@/features/cart/utils/paymentHandoff";
import { CREATE_PAYMENT } from "@/graphql/checkout/mutations";
import useAppRouter from "@/hooks/useAppRouter";
import { errorMessage } from "@/lib/errors";
import { logger } from "@/lib/logger";
import { showError } from "@/lib/toast";
import type { CreatePaymentInput, PaymentHandoff } from "@/types/checkout";
import { useMutation } from "@apollo/client/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../ui/orderHistory/i18n";
import type { BuyerOrder } from "../utils/orders";

/** Pays an order left unpaid; the API refunds a second charge for the same order. */
export default function useOrderPayment() {
  const { t } = useTranslation(NAMESPACE);
  const { replace } = useAppRouter();
  const [payingId, setPayingId] = useState<string | null>(null);
  const [createPayment] = useMutation<{ createPayment: PaymentHandoff }, { input: CreatePaymentInput }>(
    CREATE_PAYMENT,
  );

  const pay = async (order: BuyerOrder) => {
    setPayingId(order.id);
    try {
      const { data } = await createPayment({
        variables: {
          input: {
            orderId: Number(order.id),
            provider: DEFAULT_PAYMENT_PROVIDER,
            returnUrl: paymentReturnUrl(DEFAULT_PAYMENT_PROVIDER),
          },
        },
      });
      const payment = data?.createPayment;
      if (!payment) throw new Error("The payment came back empty");
      await openPaymentHandoff(payment.redirect);
      const params = { paymentId: payment.paymentId, orderId: order.id, group: order.sellerId };
      replace({ pathname: "/(cart)/confirmation", params }, () => setPayingId(null));
    } catch (error) {
      logger.error("Order payment", error);
      showError({ title: t("payError"), message: errorMessage(error) });
      setPayingId(null);
    }
  };

  return { pay, payingId };
}
