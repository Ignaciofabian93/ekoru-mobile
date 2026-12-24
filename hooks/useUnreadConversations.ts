import { UNREAD_CONVERSATION_COUNT } from "@/graphql/chat/queries";
import { askEvery } from "@/lib/polling";
import { useIsAuthenticated } from "@/store/useAuthStore";
import { useQuery } from "@apollo/client/react";

/** How many conversations have unread messages, for a menu; it only asks while the menu is in sight. */
export default function useUnreadConversations(isVisible: boolean): number {
  const isAuthenticated = useIsAuthenticated();
  const { data } = useQuery<{ myUnreadConversationCount: number }>(
    UNREAD_CONVERSATION_COUNT,
    askEvery(60_000, !isAuthenticated || !isVisible),
  );
  return data?.myUnreadConversationCount ?? 0;
}
