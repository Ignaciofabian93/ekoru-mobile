import type { DocumentNode, OperationVariables, WatchQueryFetchPolicy } from "@apollo/client";
import { useQuery } from "@apollo/client/react";

interface StableQueryOptions {
  variables?: OperationVariables;
  skip?: boolean;
  fetchPolicy?: WatchQueryFetchPolicy;
}

/** A query whose results stay on screen while the next ones load; if those fail, it has none. */
export default function useStableQuery<T>(query: DocumentNode, options?: StableQueryOptions) {
  const { data, previousData, loading, error, refetch } = useQuery<T>(query, {
    fetchPolicy: "cache-and-network",
    ...options,
  });

  return { data: data ?? (error ? undefined : previousData), loading, error, refetch };
}
