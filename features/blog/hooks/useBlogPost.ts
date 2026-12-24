import { useQuery } from "@apollo/client/react";

import { GET_BLOG_POST_BY_SLUG } from "@/graphql/blog/queries";
import useApiLanguage from "@/hooks/useApiLanguage";

import type { BlogPost } from "../types";

export default function useBlogPost(slug = "") {
  const language = useApiLanguage();
  const { data, loading, error, refetch } = useQuery<{ getBlogPostBySlug: BlogPost | null }>(
    GET_BLOG_POST_BY_SLUG,
    {
      variables: { slug, language },
      skip: !slug,
      fetchPolicy: "cache-and-network",
    },
  );

  return { post: data?.getBlogPostBySlug ?? null, loading, error, refetch };
}
