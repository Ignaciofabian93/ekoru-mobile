import { useQuery } from "@apollo/client/react";

import { GET_COMMUNITY_CATEGORY_BY_SLUG } from "@/graphql/community/queries";
import useApiLanguage from "@/hooks/useApiLanguage";

import type { CommunityCategoryDetail } from "../types";

export default function useCommunityCategory(slug = "") {
  const language = useApiLanguage();
  const { data, loading, error, refetch } = useQuery<{
    getCommunityCategoryBySlug: CommunityCategoryDetail | null;
  }>(GET_COMMUNITY_CATEGORY_BY_SLUG, { variables: { slug, language }, skip: !slug });

  return { category: data?.getCommunityCategoryBySlug ?? null, loading, error, refetch };
}
