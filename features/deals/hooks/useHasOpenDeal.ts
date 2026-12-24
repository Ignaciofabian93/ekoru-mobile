import { MY_DEALS_AS_BUYER } from "@/graphql/deals/queries";
import { useIsAuthenticated } from "@/store/useAuthStore";
import { useQuery } from "@apollo/client/react";
import type { Deal } from "../types";
import { isOpenDeal } from "../utils";

/** Whether the viewer already asked for a product, and that deal is still going. */
export default function useHasOpenDeal(productId: number): boolean {
  const { data } = useQuery<{ myDealsAsBuyer: Deal[] }>(MY_DEALS_AS_BUYER, {
    skip: !useIsAuthenticated(),
    fetchPolicy: "cache-and-network",
  });

  return (data?.myDealsAsBuyer ?? []).some(
    (deal) => isOpenDeal(deal) && (deal.product ?? deal.requestedProduct)?.id === productId,
  );
}
