import { WEB_APP_BASE_URL } from "@/config/endpoints";
import { MY_STORE_PAYMENT_SETUP } from "@/graphql/payoutSetup/queries";
import { openBrowser } from "@/lib/browser";
import { useHasSellerType } from "@/store/useAuthStore";
import { useQuery } from "@apollo/client/react";

export interface StorePaymentSetup {
  connected: boolean;
  needsReconnect: boolean;
  accountId: string | null;
  /** EKORU's commission as a fraction (0.05 = 5%). */
  commissionRate: number;
}

/** A business's Mercado Pago account. It is connected on the web, the only address Mercado Pago returns to. */
export default function usePayoutSetup() {
  const isBusiness = useHasSellerType("STARTUP", "COMPANY");
  const { data, loading, refetch } = useQuery<{ myStorePaymentSetup: StorePaymentSetup }>(
    MY_STORE_PAYMENT_SETUP,
    { skip: !isBusiness, fetchPolicy: "cache-and-network" },
  );

  const openOnWeb = async () => {
    await openBrowser(`${WEB_APP_BASE_URL}/profile/payments`);
    await refetch();
  };

  return {
    isBusiness,
    setup: data?.myStorePaymentSetup ?? null,
    loading: loading && !data,
    refetch,
    openOnWeb,
  };
}
