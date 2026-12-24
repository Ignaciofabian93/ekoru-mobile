import { useQuery } from "@apollo/client/react";

import { GET_COMMUNITY_SUBCATEGORY_BY_SLUG } from "@/graphql/community/queries";
import useApiLanguage from "@/hooks/useApiLanguage";

import type { CommunitySubcategoryDetail } from "../types";

export default function useCommunitySubcategory(slug = "") {
  const language = useApiLanguage();
  const { data, loading, error, refetch } = useQuery<{
    getCommunitySubCategoryBySlug: CommunitySubcategoryDetail | null;
  }>(GET_COMMUNITY_SUBCATEGORY_BY_SLUG, { variables: { slug, language }, skip: !slug });

  return { subcategory: data?.getCommunitySubCategoryBySlug ?? null, loading, error, refetch };
}
