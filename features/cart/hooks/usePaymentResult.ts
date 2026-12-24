import { GET_PAYMENT_STATUS } from "@/graphql/checkout/queries";
import useOnReturn from "@/hooks/useOnReturn";
import useCartStore from "@/store/useCartStore";
import type { PaymentResult } from "@/types/checkout";
import { NetworkStatus } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import { useCallback, useEffect, useState } from "react";

/** Payment states the backend will not move away from. */
const FINAL_STATUSES = [
  "COMPLETED",
  "FAILED",
  "CANCELLED",
  "REFUNDED",
  "PARTIALLY_REFUNDED",
  "EXPIRED",
] as const;

const POLL_INTERVAL_MS = 3000;
/** Stop polling after this long so a stuck payment doesn't drain the battery. */
const POLL_TIMEOUT_MS = 90_000;

export type PaymentOutcome = "PENDING" | "PAID" | "FAILED" | "UNKNOWN";

/** What happened to a payment. The app never sees the result, so it asks the API until it settles. */
export default function usePaymentResult(paymentId?: string, groupId?: string) {
  const clearGroup = useCartStore((s) => s.clearGroup);
  // Asking again starts another round of polling
  const [round, setRound] = useState(0);

  const { data, loading, networkStatus, refetch, startPolling, stopPolling } = useQuery<{
    payment: PaymentResult | null;
  }>(GET_PAYMENT_STATUS, {
    variables: { paymentId },
    skip: !paymentId,
    fetchPolicy: "network-only",
  });

  const status = data?.payment?.status;
  const isFinal = !!status && (FINAL_STATUSES as readonly string[]).includes(status);
  const isPending = Boolean(paymentId) && !isFinal;

  useEffect(() => {
    if (!isPending) return;
    startPolling(POLL_INTERVAL_MS);
    const timer = setTimeout(stopPolling, POLL_TIMEOUT_MS);
    return () => {
      clearTimeout(timer);
      stopPolling();
    };
  }, [isPending, round, startPolling, stopPolling]);

  const checkAgain = useCallback(() => {
    refetch().catch(() => undefined);
    setRound((count) => count + 1);
  }, [refetch]);

  // Back from the bank's app, the payment may have gone through
  useOnReturn(isPending, checkAgain);

  // Only once the money is in, so a failed payment can be tried again
  useEffect(() => {
    if (status === "COMPLETED" && groupId) clearGroup(groupId);
  }, [status, groupId, clearGroup]);

  const outcome: PaymentOutcome = !paymentId
    ? "UNKNOWN"
    : status === "COMPLETED"
      ? "PAID"
      : isFinal
        ? "FAILED"
        : "PENDING";

  return {
    payment: data?.payment ?? null,
    outcome,
    loading: loading && !data,
    isChecking: networkStatus === NetworkStatus.refetch,
    checkAgain,
  };
}
