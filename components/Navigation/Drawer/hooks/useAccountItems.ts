import useListingTypes from "@/hooks/useListingTypes";
import usePendingDeals from "@/hooks/usePendingDeals";
import useUnreadConversations from "@/hooks/useUnreadConversations";
import { ACCOUNT_ITEMS, type AccountKey } from "../constants/menu";

/** The account's links, with what waits behind each; only stores have sales. */
export default function useAccountItems(isOpen: boolean) {
  const counts: Partial<Record<AccountKey, number>> = {
    deals: usePendingDeals(isOpen),
    messages: useUnreadConversations(isOpen),
  };
  const hasStore = useListingTypes().includes("STORE_PRODUCT");

  return ACCOUNT_ITEMS.filter(({ key }) => key !== "sales" || hasStore).map((item) => ({
    ...item,
    count: counts[item.key],
  }));
}
