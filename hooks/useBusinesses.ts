import { GET_BUSINESSES } from "@/graphql/users/queries";
import type { PageInfo } from "@/types/general";
import type { PublicSeller } from "@/types/user";
import useApiLanguage from "./useApiLanguage";
import type { BusinessKind } from "./useCategoryBusinesses";
import { usePagedFilters } from "./useListFilters";
import useStableQuery from "./useStableQuery";

/** The enum's names: the local `BusinessType` enum is numeric. */
const TYPES: Record<BusinessKind, string> = { stores: "RETAIL", services: "SERVICES" };

/** A page of all the stores, or of all the service providers. */
export default function useBusinesses(kind: BusinessKind) {
  const language = useApiLanguage();
  const list = usePagedFilters({});
  const { page, pageSize } = list;
  const { data, loading, error, refetch } = useStableQuery<{
    getSellers: { nodes: PublicSeller[]; pageInfo: PageInfo } | null;
  }>(GET_BUSINESSES, { variables: { language, page, pageSize, businessType: TYPES[kind] } });
  const { nodes: businesses = [], pageInfo } = data?.getSellers ?? {};

  return { ...list, hasActiveFilters: false, businesses, pageInfo, loading, error, refetch };
}
