import type { DocumentNode, OperationVariables } from "@apollo/client";
import { useQuery } from "@apollo/client/react";

/** A list others can change, such as orders: it shows what it has while it asks again. */
export default function useRecords<T>(query: DocumentNode, field: string, variables?: OperationVariables) {
  const { data, loading, error, refetch } = useQuery<Record<string, { nodes: T[] }>>(query, {
    variables,
    fetchPolicy: "cache-and-network",
    notifyOnNetworkStatusChange: true,
  });

  return {
    items: data?.[field].nodes ?? [],
    loading: loading && !data,
    refreshing: loading && Boolean(data),
    error,
    refetch,
  };
}
