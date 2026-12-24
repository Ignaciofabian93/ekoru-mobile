import type { Deal } from "@/features/deals/types";
import { PENDING_DEALS } from "@/graphql/deals/queries";
import { askEvery } from "@/lib/polling";
import { useIsAuthenticated } from "@/store/useAuthStore";
import { isDealWaiting } from "@/utils/deals";
import { useQuery } from "@apollo/client/react";

/** How many deals wait for the viewer, for a menu; it only asks while the menu is in sight. */
export default function usePendingDeals(isVisible: boolean): number {
  const isAuthenticated = useIsAuthenticated();
  const { data } = useQuery<{ myDealsAsBuyer: Deal[]; myDealsAsSeller: Deal[] }>(
    PENDING_DEALS,
    askEvery(60_000, !isAuthenticated || !isVisible),
  );
  if (!data) return 0;
  return (
    data.myDealsAsBuyer.filter((deal) => isDealWaiting(deal, "buyer")).length +
    data.myDealsAsSeller.filter((deal) => isDealWaiting(deal, "seller")).length
  );
}
