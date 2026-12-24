import { useQuery } from "@apollo/client/react";
import type { DocumentNode } from "graphql";
import { useMemo } from "react";

import type { Product } from "@/features/marketplace/types";
import type { StoreListProduct } from "@/features/stores/types";
import { GET_HOME_BUSINESSES, GET_HOME_PUBLISHED_COUNTS } from "@/graphql/home/queries";
import { GET_COUNTIES_NEAR } from "@/graphql/location/queries";
import { GET_PRODUCTS } from "@/graphql/marketplace/queries";
import { GET_STORE_PRODUCTS } from "@/graphql/stores/queries";
import useApiLanguage from "@/hooks/useApiLanguage";
import useStableQuery from "@/hooks/useStableQuery";
import type { ExploreLocation } from "@/store/useExploreLocationStore";
import type { PublicSeller } from "@/types/user";
import countPublished, { type PublishedCounts } from "../utils/countPublished";

interface RailQueryOptions {
  variables?: Record<string, unknown>;
  skip?: boolean;
}

/** The first page of a list, with the props of the rail that shows it. */
function useRailQuery<T>(
  query: DocumentNode,
  root: string,
  { variables, skip = false }: RailQueryOptions = {},
) {
  const { data, loading, error, refetch } = useStableQuery<Record<string, { nodes: T[] }>>(query, {
    variables: { page: 1, ...variables },
    skip,
  });
  // One that is skipped still waits for the comunas around.
  return { nodes: data?.[root]?.nodes ?? [], loading: loading || skip, error, onRetry: refetch };
}

interface NearbyOptions {
  /** Only from these comunas. */
  countyIds?: number[];
  skip?: boolean;
}

/** Second-hand products: the ones open to a swap, or the ones only for sale. */
export function useHomeProducts(isExchangeable: boolean, { countyIds, skip }: NearbyOptions = {}) {
  const { nodes: products, ...rail } = useRailQuery<Product>(GET_PRODUCTS, "getProducts", {
    variables: { pageSize: countyIds ? 12 : 8, filter: { countyIds, isExchangeable } },
    skip,
  });
  return { products, ...rail };
}

/** Sustainable store products. */
export function useHomeStoreProducts({ countyIds, skip }: NearbyOptions = {}) {
  const { nodes: products, ...rail } = useRailQuery<StoreListProduct>(
    GET_STORE_PRODUCTS,
    "getStoreProducts",
    { variables: { pageSize: 12, filter: { countyIds } }, skip },
  );
  return { products, ...rail };
}

/** Active stores or service providers, with how many items each one has published. */
export function useHomeBusinesses(
  kind: "store" | "provider",
  { countyIds, skip = false }: NearbyOptions = {},
) {
  const language = useApiLanguage();
  const isStore = kind === "store";

  const { nodes: businesses, ...rail } = useRailQuery<PublicSeller>(GET_HOME_BUSINESSES, "getSellers", {
    variables: {
      language,
      pageSize: 20,
      isActive: true,
      // The enum's name: the local `BusinessType` enum is numeric.
      businessType: isStore ? "RETAIL" : "SERVICES",
      countyIds,
    },
    skip,
  });

  const sellerIds = businesses.map(({ id }) => id);
  const { data: published } = useQuery<PublishedCounts>(GET_HOME_PUBLISHED_COUNTS, {
    variables: { sellerIds },
    skip: sellerIds.length === 0,
  });
  const counts = useMemo(() => countPublished(published), [published]);

  return { businesses, counts, ...rail };
}

/** Ids of the comunas within `radiusKm` of a position; the previous ones stay while new ones load. */
export function useNearbyCounties({ latitude, longitude }: ExploreLocation, radiusKm: number) {
  const language = useApiLanguage();
  const { data, error, refetch } = useStableQuery<{ countiesNear: { id: number }[] }>(GET_COUNTIES_NEAR, {
    variables: { radiusKm, latitude, longitude, language },
    fetchPolicy: "cache-first",
  });
  const counties = data?.countiesNear;
  const countyIds = useMemo(() => counties?.map((county) => county.id), [counties]);
  return { countyIds, error, refetch };
}
