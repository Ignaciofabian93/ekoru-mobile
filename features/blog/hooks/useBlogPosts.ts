import { GET_BLOG_POSTS_BY_CATEGORY } from "@/graphql/blog/queries";
import useApiLanguage from "@/hooks/useApiLanguage";
import useListFilters from "@/hooks/useListFilters";
import useStableQuery from "@/hooks/useStableQuery";
import type { PageInfo } from "@/types/general";

import type { BlogPost } from "../types";

/** A page of the posts on a topic. */
export default function useBlogPosts(categorySlug = "") {
  const language = useApiLanguage();
  const { variables, ...list } = useListFilters();
  const { page, pageSize } = variables;
  const { data, loading, error, refetch } = useStableQuery<{
    getBlogPostsByCategory: { nodes: BlogPost[]; pageInfo: PageInfo };
  }>(GET_BLOG_POSTS_BY_CATEGORY, {
    variables: { categorySlug, language, page, pageSize },
    skip: !categorySlug,
  });
  const { nodes: posts = [], pageInfo } = data?.getBlogPostsByCategory ?? {};

  return { ...list, posts, pageInfo, loading, error, refetch };
}
