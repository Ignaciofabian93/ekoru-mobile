import type { Product } from "@/features/marketplace/types";
import type { ServiceNode } from "@/features/services/types";
import type { StoreListProduct } from "@/features/stores/types";
import { GET_MY_FAVORITES } from "@/graphql/marketplace/queries";
import { GET_MY_FAVORITE_SERVICES } from "@/graphql/services/queries";
import { GET_MY_FAVORITE_STORE_PRODUCTS } from "@/graphql/stores/queries";
import useListFilters from "@/hooks/useListFilters";
import useStableQuery from "@/hooks/useStableQuery";
import type { PageInfo } from "@/types/general";
import { useState } from "react";

interface Page<T> {
  nodes: T[];
  pageInfo: PageInfo;
}

interface FavoritesData {
  getMyFavorites?: Page<Product>;
  getMyFavoriteStoreProducts?: Page<StoreListProduct>;
  getMyFavoriteServices?: Page<ServiceNode>;
}

const QUERIES = {
  products: GET_MY_FAVORITES,
  stores: GET_MY_FAVORITE_STORE_PRODUCTS,
  services: GET_MY_FAVORITE_SERVICES,
};

export type FavoritesTab = keyof typeof QUERIES;

export const FAVORITES_TABS = Object.keys(QUERIES) as FavoritesTab[];

/** What the seller liked, by section; only the open tab loads. */
export default function useFavorites() {
  const [tab, setTab] = useState<FavoritesTab>("products");
  const { page, pageSize, setPage, setPageSize } = useListFilters();
  const { data, loading, error, refetch } = useStableQuery<FavoritesData>(QUERIES[tab], {
    variables: { page, pageSize },
  });

  // Another tab's results may still be there while this one loads
  const products = tab === "products" ? data?.getMyFavorites : undefined;
  const storeProducts = tab === "stores" ? data?.getMyFavoriteStoreProducts : undefined;
  const services = tab === "services" ? data?.getMyFavoriteServices : undefined;
  const pageInfo = (products ?? storeProducts ?? services)?.pageInfo;

  // Unliking the only item of the last page leaves it empty
  if (!loading && pageInfo && pageInfo.totalPages > 0 && page > pageInfo.totalPages)
    setPage(pageInfo.totalPages);

  return {
    tab,
    changeTab: (next: FavoritesTab) => {
      setTab(next);
      setPage(1);
    },
    products: products?.nodes ?? [],
    storeProducts: storeProducts?.nodes ?? [],
    services: services?.nodes ?? [],
    pageInfo,
    pageSize,
    setPage,
    setPageSize,
    loading,
    error,
    refetch,
  };
}
