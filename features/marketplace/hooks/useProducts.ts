import { GET_PRODUCTS } from "@/graphql/marketplace/queries";
import useListFilters from "@/hooks/useListFilters";
import useStableQuery from "@/hooks/useStableQuery";
import type { PageInfo } from "@/types/general";

import type { Product } from "../types";

/** A page of everything on the marketplace, with its filters. */
export default function useProducts() {
  const { variables, ...list } = useListFilters();
  const { data, loading, error, refetch } = useStableQuery<{
    getProducts: { nodes: Product[]; pageInfo: PageInfo };
  }>(GET_PRODUCTS, { variables });
  const { nodes: items = [], pageInfo } = data?.getProducts ?? {};

  return { ...list, items, pageInfo, loading, error, refetch };
}
