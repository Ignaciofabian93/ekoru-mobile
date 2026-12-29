import { GET_STORE_PRODUCTS } from "@/graphql/stores/queries";
import useListFilters from "@/hooks/useListFilters";
import useStableQuery from "@/hooks/useStableQuery";
import type { PageInfo } from "@/types/general";

import type { StoreListProduct } from "../types";

/** A page of everything the stores sell, with its filters. */
export default function useStoreProducts() {
  const { variables, ...list } = useListFilters();
  const { data, loading, error, refetch } = useStableQuery<{
    getStoreProducts: { nodes: StoreListProduct[]; pageInfo: PageInfo } | null;
  }>(GET_STORE_PRODUCTS, { variables });
  const { nodes: items = [], pageInfo } = data?.getStoreProducts ?? {};

  return { ...list, items, pageInfo, loading, error, refetch };
}
