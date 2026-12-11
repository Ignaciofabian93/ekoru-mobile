import { useQuery } from "@apollo/client/react";
import type { DocumentNode } from "graphql";
import { useMemo } from "react";

import type { StoreProductCardProduct } from "@/components/Cards/ProductCards/StoreProductCard";
import type { Product } from "@/features/marketplace/types";
import {
  GET_HOME_BUSINESSES,
  GET_HOME_EXCHANGEABLE_PRODUCTS,
  GET_HOME_NEARBY_MARKETPLACE_PRODUCTS,
  GET_HOME_SALE_PRODUCTS,
  GET_HOME_SERVICE_PROVIDER_COUNTS,
  GET_HOME_STORE_SELLER_COUNTS,
} from "@/graphql/home/queries";
import { GET_COUNTIES_NEAR } from "@/graphql/location/queries";
import { GET_STORE_PRODUCTS } from "@/graphql/stores/queries";
import type { ExploreLocation } from "@/store/useExploreLocationStore";
import type { Seller } from "@/types/user";

const RAIL_SIZE = 8;

type ProductPage = { nodes: Product[] };

/**
 * One rail's worth of marketplace products. Keeps the previous page on screen
 * while a refetch runs so the rail doesn't flash empty.
 */
function useProductRail<K extends string>(
  query: DocumentNode,
  root: K,
  { variables, skip = false }: { variables?: Record<string, unknown>; skip?: boolean } = {},
) {
  const { data, previousData, loading, error } = useQuery<Record<K, ProductPage>>(query, {
    variables: { page: 1, pageSize: RAIL_SIZE, ...variables },
    skip,
    fetchPolicy: "cache-and-network",
  });
  const payload = data?.[root] ?? previousData?.[root];
  return { products: payload?.nodes ?? [], loading, error };
}

/** Products their sellers are willing to swap. */
export function useExchangeableProducts() {
  return useProductRail(GET_HOME_EXCHANGEABLE_PRODUCTS, "getExchangeableProducts");
}

/** Products listed for sale only — the ones the swap rail leaves out. */
export function useSaleProducts() {
  return useProductRail(GET_HOME_SALE_PRODUCTS, "getProducts");
}

/**
 * Marketplace products from sellers in the given comunas — one "near you" rail
 * for sale only, one open to swaps. Skipped until the comunas are known:
 * without countyIds the query would list the whole marketplace.
 */
export function useNearbyMarketplaceProducts(countyIds: number[] | undefined, isExchangeable: boolean) {
  return useProductRail(GET_HOME_NEARBY_MARKETPLACE_PRODUCTS, "getProducts", {
    variables: { pageSize: 12, filter: { countyIds, isExchangeable } },
    skip: !countyIds,
  });
}

/** GraphQL `Language` enum from the app language ("es" → "ES"). */
function apiLanguage(language: string): string {
  return language.slice(0, 2).toUpperCase();
}

/**
 * Active stores (RETAIL) or service providers (SERVICES), with each one's
 * catalogue count joined in by id from its subgraph — `Seller` carries none.
 * The counts land after the cards render, and the footer fills in then.
 */
export function useHomeBusinesses(
  kind: "store" | "provider",
  language: string,
  /** Only businesses located in these comunas (the "near you" rails). */
  { countyIds, skip = false }: { countyIds?: number[]; skip?: boolean } = {},
) {
  const isStore = kind === "store";
  const { data, previousData, loading, error } = useQuery<{ getSellers: { nodes: Seller[] } }>(
    GET_HOME_BUSINESSES,
    {
      variables: {
        language: apiLanguage(language),
        page: 1,
        pageSize: 20,
        isActive: true,
        // Sent as the enum's name: the local `BusinessType` enum is numeric.
        businessType: isStore ? "RETAIL" : "SERVICES",
        countyIds,
      },
      skip,
      fetchPolicy: "cache-and-network",
    },
  );

  const { data: storeCounts } = useQuery<{
    getStoreSellers: { sellerId: string; productCount: number }[];
  }>(GET_HOME_STORE_SELLER_COUNTS, { skip: skip || !isStore, fetchPolicy: "cache-first" });

  const { data: providerCounts } = useQuery<{
    getServiceProviders: { sellerId: string; serviceCount: number }[];
  }>(GET_HOME_SERVICE_PROVIDER_COUNTS, { skip: skip || isStore, fetchPolicy: "cache-first" });

  const counts = useMemo(() => {
    const rows = isStore
      ? (storeCounts?.getStoreSellers ?? []).map((r) => [r.sellerId, r.productCount] as const)
      : (providerCounts?.getServiceProviders ?? []).map((r) => [r.sellerId, r.serviceCount] as const);
    return Object.fromEntries(rows) as Record<string, number>;
  }, [isStore, storeCounts, providerCounts]);

  const payload = data?.getSellers ?? previousData?.getSellers;
  return { businesses: payload?.nodes ?? [], counts, loading, error };
}

/** Sustainable store products for the home rail; with `countyIds`, only from stores there. */
export function useHomeStoreProducts({
  countyIds,
  skip = false,
}: { countyIds?: number[]; skip?: boolean } = {}) {
  const { data, previousData, loading, error } = useQuery<{
    getStoreProducts: { nodes: (StoreProductCardProduct & { id: string | number })[] };
  }>(GET_STORE_PRODUCTS, {
    variables: {
      page: 1,
      pageSize: 12,
      enablePagination: false,
      filter: countyIds ? { countyIds } : undefined,
    },
    skip,
    fetchPolicy: "cache-and-network",
  });
  const payload = data?.getStoreProducts ?? previousData?.getStoreProducts;
  return { products: payload?.nodes ?? [], loading, error };
}

export type NearbyCounty = { id: number; county: string; cityId: number; distanceKm: number };

/**
 * The comunas within `radiusKm` of where the user explores, as the ids the
 * listings filter by. Keeps the previous radius's comunas while the next ones
 * load, so the rails don't drop to their skipped (empty) state in between.
 */
export function useNearbyCounties(
  location: ExploreLocation | null,
  radiusKm: number,
  language: string,
) {
  const { data, previousData, loading, error } = useQuery<{ countiesNear: NearbyCounty[] }>(
    GET_COUNTIES_NEAR,
    {
      variables: {
        radiusKm,
        latitude: location?.latitude,
        longitude: location?.longitude,
        language: apiLanguage(language),
      },
      skip: !location,
    },
  );
  const counties = (data ?? previousData)?.countiesNear;
  const countyIds = useMemo(() => counties?.map((c) => c.id), [counties]);
  return { countyIds, loading, error };
}
