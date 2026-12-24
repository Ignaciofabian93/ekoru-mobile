import { DEFAULT_PAYMENT_PROVIDER } from "@/features/cart/constants/shippingMethods";
import { openPaymentHandoff, paymentReturnUrl } from "@/features/cart/utils/paymentHandoff";
import { CREATE_QUOTATION_PAYMENT } from "@/graphql/checkout/mutations";
import {
  ACCEPT_QUOTATION,
  DECLINE_QUOTATION,
  GET_MY_PROVIDER_QUOTATIONS,
  GET_MY_QUOTATIONS,
  UPDATE_QUOTATION,
} from "@/graphql/services/quotations";
import useAppRouter from "@/hooks/useAppRouter";
import { attempt, errorMessage } from "@/lib/errors";
import { logger } from "@/lib/logger";
import { showError } from "@/lib/toast";
import type { PaymentHandoff } from "@/types/checkout";
import { useMutation } from "@apollo/client/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";
import type { Quotation, QuoteReply } from "../utils/quotations";
import useRecords from "./useRecords";

const refetchQueries = [{ query: GET_MY_QUOTATIONS }, { query: GET_MY_PROVIDER_QUOTATIONS }];

/** The quotes the seller asked for, to accept and pay, and the ones to answer as a provider. */
export default function useQuotations() {
  const { t } = useTranslation(NAMESPACE);
  const { replace } = useAppRouter();
  const sent = useRecords<Quotation>(GET_MY_QUOTATIONS, "myQuotations");
  const received = useRecords<Quotation>(GET_MY_PROVIDER_QUOTATIONS, "myProviderQuotations");
  const [acceptQuotation, accepting] = useMutation(ACCEPT_QUOTATION, { refetchQueries });
  const [declineQuotation, declining] = useMutation(DECLINE_QUOTATION, { refetchQueries });
  const [updateQuotation, updating] = useMutation(UPDATE_QUOTATION, { refetchQueries });
  const [createQuotationPayment] = useMutation<{ createQuotationPayment: PaymentHandoff }>(
    CREATE_QUOTATION_PAYMENT,
  );
  const [payingId, setPayingId] = useState<string | null>(null);

  const accept = (id: string) => attempt(() => acceptQuotation({ variables: { id } }), t("quotes.error"));
  const decline = (id: string) => attempt(() => declineQuotation({ variables: { id } }), t("quotes.error"));
  const respond = (input: QuoteReply) =>
    attempt(() => updateQuotation({ variables: { input } }), t("quotes.error"));

  const pay = async (id: string) => {
    setPayingId(id);
    try {
      const { data } = await createQuotationPayment({
        variables: {
          quotationId: Number(id),
          returnUrl: paymentReturnUrl(DEFAULT_PAYMENT_PROVIDER),
          provider: DEFAULT_PAYMENT_PROVIDER,
        },
      });
      const payment = data?.createQuotationPayment;
      if (!payment) throw new Error("The payment came back empty");
      await openPaymentHandoff(payment.redirect);
      const params = { paymentId: payment.paymentId, kind: "quote" };
      replace({ pathname: "/(cart)/confirmation", params }, () => setPayingId(null));
    } catch (error) {
      logger.error("Quote payment", error);
      showError({ title: t("quotes.error"), message: errorMessage(error) });
      setPayingId(null);
    }
  };

  return {
    sent,
    received,
    busy: accepting.loading || declining.loading || updating.loading,
    payingId,
    accept,
    decline,
    respond,
    pay,
  };
}
