import { MARK_ALL_NOTIFICATIONS_READ, MARK_NOTIFICATION_READ } from "@/graphql/notifications/mutations";
import { MY_NOTIFICATIONS, UNREAD_NOTIFICATION_COUNT } from "@/graphql/notifications/queries";
import { useIsAuthenticated } from "@/store/useAuthStore";
import { NetworkStatus } from "@apollo/client";
import { useApolloClient, useMutation, useQuery } from "@apollo/client/react";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import type { AppNotification } from "../types";

const PAGE_SIZE = 20;

type NotificationFilter = "all" | "unread";

/** The signed-in seller's notifications, newest first, and marking them read. */
export default function useNotifications() {
  const client = useApolloClient();
  const isAuthenticated = useIsAuthenticated();
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const [pageSize, setPageSize] = useState(PAGE_SIZE);
  const onlyUnread = filter === "unread";
  const variables = { page: 1, pageSize, onlyUnread };

  const { data, previousData, loading, networkStatus, error, refetch } = useQuery<{
    myNotifications: { nodes: AppNotification[]; pageInfo: { hasNextPage: boolean } };
  }>(MY_NOTIFICATIONS, { variables, skip: !isAuthenticated, fetchPolicy: "cache-and-network" });

  // The tab stays mounted: each visit brings what the bell counted since the last one.
  useFocusEffect(
    useCallback(() => {
      if (!isAuthenticated) return;
      const visit = { page: 1, pageSize, onlyUnread };
      client
        .query({ query: MY_NOTIFICATIONS, variables: visit, fetchPolicy: "network-only" })
        .catch(() => undefined);
    }, [client, isAuthenticated, pageSize, onlyUnread]),
  );

  const refetchQueries = [{ query: MY_NOTIFICATIONS, variables }, { query: UNREAD_NOTIFICATION_COUNT }];
  const [markReadMutation] = useMutation(MARK_NOTIFICATION_READ, { refetchQueries });
  const [markAllReadMutation, { loading: markingAll }] = useMutation(MARK_ALL_NOTIFICATIONS_READ, {
    refetchQueries,
  });

  // While more load, the ones already listed stay; the other filter starts over.
  const list = (data ?? (pageSize > PAGE_SIZE ? previousData : undefined))?.myNotifications;

  return {
    notifications: list?.nodes ?? [],
    filter,
    changeFilter: (next: NotificationFilter) => {
      setFilter(next);
      setPageSize(PAGE_SIZE);
    },
    hasMore: list?.pageInfo.hasNextPage ?? false,
    showMore: () => setPageSize((size) => size + PAGE_SIZE),
    loading: loading && !list,
    loadingMore: networkStatus === NetworkStatus.setVariables,
    refreshing: networkStatus === NetworkStatus.refetch,
    error,
    refetch,
    // One that fails just stays unread.
    markRead: (id: number) => void markReadMutation({ variables: { id } }).catch(() => undefined),
    markAllRead: () => void markAllReadMutation().catch(() => undefined),
    markingAll,
  };
}
