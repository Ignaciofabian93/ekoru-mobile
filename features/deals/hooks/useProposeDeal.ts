import { PROPOSE_EXCHANGE_DEAL, PROPOSE_SALE_DEAL } from "@/graphql/deals/mutations";
import { MY_DEALS_AS_BUYER } from "@/graphql/deals/queries";
import { attempt } from "@/lib/errors";
import { showSuccess } from "@/lib/toast";
import type { ApolloCache } from "@apollo/client";
import { useMutation } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";
import type { Deal } from "../types";

/** Adds the new deal to the list, so every screen knows of it at once. */
const addToMyDeals = (cache: ApolloCache, deal?: Deal) =>
  void cache.updateQuery<{ myDealsAsBuyer: Deal[] }>({ query: MY_DEALS_AS_BUYER }, (list) =>
    list && deal ? { myDealsAsBuyer: [deal, ...list.myDealsAsBuyer] } : undefined,
  );

/** Asks the owner of a used product for it, for cash or for one of one's own. Each tells whether it was sent. */
export default function useProposeDeal() {
  const { t } = useTranslation(NAMESPACE);
  const [proposeSale, { loading }] = useMutation<{ proposeSaleDeal: Deal }>(PROPOSE_SALE_DEAL, {
    update: (cache, { data }) => addToMyDeals(cache, data?.proposeSaleDeal),
  });
  const [proposeExchange] = useMutation<{ proposeExchangeDeal: Deal }>(PROPOSE_EXCHANGE_DEAL, {
    update: (cache, { data }) => addToMyDeals(cache, data?.proposeExchangeDeal),
  });

  const send = async (action: () => Promise<unknown>) => {
    const isSent = await attempt(action, t("proposal.failed"));
    if (isSent) showSuccess({ title: t("proposal.sent"), message: t("proposal.sentMessage") });
    return isSent;
  };

  return {
    isRequesting: loading,
    proposePurchase: (productId: number) => send(() => proposeSale({ variables: { productId } })),
    proposeExchange: (requestedProductId: number, offeredProductId: number, message?: string) =>
      send(() => proposeExchange({ variables: { requestedProductId, offeredProductId, message } })),
  };
}
