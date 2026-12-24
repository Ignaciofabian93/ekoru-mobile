import { UNREAD_NOTIFICATION_COUNT } from "@/graphql/notifications/queries";
import { askEvery } from "@/lib/polling";
import { useIsAuthenticated } from "@/store/useAuthStore";
import { useQuery } from "@apollo/client/react";
import { useIsFocused } from "expo-router";

const POLL_INTERVAL_MS = 30_000;

/** How many notifications are unread; asked again while the screen is the one in front, as on the web. */
export default function useUnreadNotifications(): number {
  const isAuthenticated = useIsAuthenticated();
  const isFocused = useIsFocused();
  const { data } = useQuery<{ unreadNotificationCount: number }>(
    UNREAD_NOTIFICATION_COUNT,
    askEvery(isFocused ? POLL_INTERVAL_MS : 0, !isAuthenticated),
  );
  return isAuthenticated ? (data?.unreadNotificationCount ?? 0) : 0;
}
