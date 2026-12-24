import {
  BLOCK_CONVERSATION,
  MARK_CONVERSATION_READ,
  REPORT_MESSAGE,
  SEND_MESSAGE,
  UNBLOCK_CONVERSATION,
} from "@/graphql/chat/mutations";
import { CONVERSATION, CONVERSATION_MESSAGES } from "@/graphql/chat/queries";
import { attempt } from "@/lib/errors";
import { showSuccess } from "@/lib/toast";
import { useApolloClient, useMutation, useQuery } from "@apollo/client/react";
import { useIsFocused } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AppState } from "react-native";
import type { ChatConversation, ChatMessage } from "../types";
import { mergeMessages } from "../utils";

/** How often an open thread asks for new messages. */
const POLL_MS = 4000;
const PAGE = 30;
const READ_REFETCH = ["UnreadConversationCount", "MyConversations"];

interface MessagesResponse {
  conversationMessages: { nodes: ChatMessage[]; hasMore: boolean };
}

/** One open conversation: its messages, oldest first, and what can be done with it. */
export default function useConversationThread(conversationId: number) {
  const client = useApolloClient();
  const { t } = useTranslation();
  const isFocused = useIsFocused();

  const { data, error, refetch } = useQuery<{ conversation: ChatConversation }>(CONVERSATION, {
    variables: { id: conversationId },
    fetchPolicy: "cache-and-network",
    pollInterval: isFocused ? 15_000 : 0,
  });

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const newestId = useRef<number | null>(null);

  const [markReadMutation] = useMutation(MARK_CONVERSATION_READ, { refetchQueries: READ_REFETCH });
  const [sendMutation, { loading: sending }] = useMutation<{ sendMessage: ChatMessage }>(SEND_MESSAGE);
  const [reportMutation] = useMutation(REPORT_MESSAGE);
  const [blockMutation] = useMutation(BLOCK_CONVERSATION);
  const [unblockMutation] = useMutation(UNBLOCK_CONVERSATION);

  const markRead = useCallback(() => {
    void markReadMutation({ variables: { conversationId } }).catch(() => undefined);
  }, [markReadMutation, conversationId]);

  const fetchMessages = useCallback(
    async (variables: { before?: number; after?: number }) => {
      const result = await client.query<MessagesResponse>({
        query: CONVERSATION_MESSAGES,
        variables: { conversationId, limit: PAGE, ...variables },
        fetchPolicy: "network-only",
      });
      return result.data?.conversationMessages ?? { nodes: [], hasMore: false };
    },
    [client, conversationId],
  );

  const add = useCallback((incoming: ChatMessage[]) => {
    if (!incoming.length) return;
    setMessages((current) => {
      const merged = mergeMessages(current, incoming);
      newestId.current = merged[merged.length - 1]?.id ?? newestId.current;
      return merged;
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchMessages({})
      .then((page) => {
        if (cancelled) return;
        add(page.nodes);
        setHasMore(page.hasMore);
        setLoaded(true);
        markRead();
      })
      .catch(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [fetchMessages, add, markRead]);

  // Only while the thread is what's on screen: what it brings counts as read.
  useEffect(() => {
    if (!isFocused) return;
    const check = () => {
      if (AppState.currentState !== "active" || newestId.current === null) return;
      fetchMessages({ after: newestId.current })
        .then((page) => {
          add(page.nodes);
          if (page.nodes.some((message) => !message.mine)) markRead();
        })
        .catch(() => undefined);
    };
    check();
    const timer = setInterval(check, POLL_MS);
    return () => clearInterval(timer);
  }, [isFocused, fetchMessages, add, markRead]);

  /** Scrolling up again retries it. */
  const loadOlder = async () => {
    const oldest = messages[0]?.id;
    if (!oldest || !hasMore) return;
    const page = await fetchMessages({ before: oldest }).catch(() => null);
    if (!page) return;
    add(page.nodes);
    setHasMore(page.hasMore);
  };

  const send = (body: string) =>
    attempt(async () => {
      const { data: sent } = await sendMutation({ variables: { conversationId, body } });
      if (sent) add([sent.sendMessage]);
    }, t("chat.sendFailed"));

  const report = async (messageId: number) => {
    const isReported = await attempt(
      () => reportMutation({ variables: { messageId } }),
      t("chat.actionFailed"),
    );
    if (isReported) showSuccess({ title: t("chat.reported"), message: "" });
  };

  const setBlocked = (blocked: boolean) =>
    attempt(
      () => (blocked ? blockMutation : unblockMutation)({ variables: { conversationId } }),
      t("chat.actionFailed"),
    );

  return {
    conversation: data?.conversation ?? null,
    error,
    refetch,
    messages,
    loaded,
    sending,
    send,
    loadOlder,
    report,
    setBlocked,
  };
}
