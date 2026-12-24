import { MY_CONVERSATIONS } from "@/graphql/chat/queries";
import { askEvery } from "@/lib/polling";
import { useIsAuthenticated } from "@/store/useAuthStore";
import { NetworkStatus } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import type { ChatConversation } from "../types";

/** The inbox, most recent first. */
export default function useConversations() {
  const isAuthenticated = useIsAuthenticated();
  const { data, loading, networkStatus, error, refetch } = useQuery<{
    myConversations: { nodes: ChatConversation[] };
  }>(MY_CONVERSATIONS, {
    variables: { page: 1, pageSize: 30 },
    ...askEvery(15_000, !isAuthenticated),
  });

  return {
    conversations: data?.myConversations.nodes ?? [],
    loading: loading && !data,
    // Not on every poll.
    refreshing: networkStatus === NetworkStatus.refetch,
    error,
    refetch,
  };
}
