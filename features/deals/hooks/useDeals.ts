import { MY_DEALS_AS_BUYER, MY_DEALS_AS_SELLER, MY_P2P_REPUTATION } from "@/graphql/deals/queries";
import { askEvery } from "@/lib/polling";
import { useIsAuthenticated } from "@/store/useAuthStore";
import { isDealWaiting } from "@/utils/deals";
import { NetworkStatus } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import type { Deal, DealPerspective } from "../types";

interface DealList {
  deals: Deal[];
  /** How many need something from the viewer. */
  waiting: number;
  loading: boolean;
  error: unknown;
}

/** The signed-in seller's deals, on both sides, and whether they can make new ones. */
export default function useDeals() {
  const skip = !useIsAuthenticated();
  // The other party's answers show up without a refresh.
  const options = askEvery(15_000, skip);
  const asBuyer = useQuery<{ myDealsAsBuyer: Deal[] }>(MY_DEALS_AS_BUYER, options);
  const asSeller = useQuery<{ myDealsAsSeller: Deal[] }>(MY_DEALS_AS_SELLER, options);
  const reputation = useQuery<{ myP2PReputation: { blockedUntil: string | null } }>(MY_P2P_REPUTATION, {
    skip,
    fetchPolicy: "cache-and-network",
  });

  const bought = asBuyer.data?.myDealsAsBuyer ?? [];
  const sold = asSeller.data?.myDealsAsSeller ?? [];
  const blockedUntil = reputation.data?.myP2PReputation.blockedUntil;
  const lists: Record<DealPerspective, DealList> = {
    buyer: {
      deals: bought,
      waiting: bought.filter((deal) => isDealWaiting(deal, "buyer")).length,
      loading: asBuyer.loading && !asBuyer.data,
      error: asBuyer.error,
    },
    seller: {
      deals: sold,
      waiting: sold.filter((deal) => isDealWaiting(deal, "seller")).length,
      loading: asSeller.loading && !asSeller.data,
      error: asSeller.error,
    },
  };

  return {
    ...lists,
    /** Whether the server has answered, and not just the cache. */
    isReady: !asBuyer.loading && !asSeller.loading,
    isBlocked: blockedUntil ? new Date(blockedUntil).getTime() > Date.now() : false,
    refreshing: [asBuyer, asSeller].some(({ networkStatus }) => networkStatus === NetworkStatus.refetch),
    refetch: () => [asBuyer, asSeller, reputation].forEach((query) => void query.refetch()),
  };
}
