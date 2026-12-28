import { GET_SERVICE_PROVIDERS } from "@/graphql/services/queries";
import { GET_STORE_SELLERS } from "@/graphql/stores/queries";
import type { PublicSeller } from "@/types/user";
import useStableQuery from "./useStableQuery";

const QUERIES = { stores: GET_STORE_SELLERS, services: GET_SERVICE_PROVIDERS };

export type BusinessKind = keyof typeof QUERIES;

/** The stores or providers with something in a category; it waits until the category is known. */
export default function useCategoryBusinesses(kind: BusinessKind, categoryId?: number) {
  const isUnknown = categoryId === undefined;
  const { data, loading, error, refetch } = useStableQuery<{
    businesses: { seller: PublicSeller | null }[];
  }>(QUERIES[kind], { variables: { categoryId }, skip: isUnknown });

  return {
    businesses: (data?.businesses ?? []).flatMap(({ seller }) => seller ?? []),
    loading: loading || isUnknown,
    error,
    refetch,
  };
}
