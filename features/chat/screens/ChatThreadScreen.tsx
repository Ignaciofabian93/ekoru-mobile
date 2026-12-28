import LoadError from "@/components/Feedback/LoadError/LoadError";
import Loading from "@/components/Feedback/Loading/Loading";
import { MainLayout } from "@/components/Layout";
import IconTile from "@/components/Primitives/IconTile/IconTile";
import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import { Lock, ShieldCheck } from "lucide-react-native";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, View } from "react-native";
import useConversationThread from "../hooks/useConversationThread";
import Composer from "../ui/Composer";
import MessageBubble from "../ui/MessageBubble";
import ThreadFrame from "../ui/ThreadFrame";
import ThreadHeader from "../ui/ThreadHeader";

export default function ChatThreadScreen({ conversationId }: { conversationId: number }) {
  const { t } = useTranslation();
  const thread = useConversationThread(conversationId);
  const { conversation, messages } = thread;
  const list = useRef<FlatList>(null);

  if (!conversation) {
    return (
      <MainLayout>
        {thread.error ? (
          <LoadError fill title={t("chat.loadFailed")} onRetry={thread.refetch} />
        ) : (
          <Loading fill />
        )}
      </MainLayout>
    );
  }

  const isBlocked = conversation.status === "BLOCKED";

  /** Shows what was just sent, also to who was reading older messages. */
  const send = async (body: string) => {
    const isSent = await thread.send(body);
    if (isSent) list.current?.scrollToOffset({ offset: 0 });
    return isSent;
  };

  const footer = isBlocked ? (
    <View className="flex flex-row items-center gap-2">
      <Lock size={14} color={colors.foregroundSecondary} />
      <Text size="sm" color="secondary" className="flex-1">
        {t(conversation.blockedByMe ? "chat.blockedByYou" : "chat.blockedByThem")}
      </Text>
    </View>
  ) : (
    <Composer sending={thread.sending} onSend={send} />
  );

  return (
    <MainLayout scroll={false} footer={footer}>
      <ThreadFrame>
        <ThreadHeader conversation={conversation} onBlock={(blocked) => void thread.setBlocked(blocked)} />

        {conversation.contactAllowed || isBlocked ? null : (
          <View className="flex flex-row items-center gap-3 border-b border-border-light bg-surface px-4 py-2.5">
            <IconTile icon={ShieldCheck} size="xs" />
            <Text size="xs" color="secondary" className="flex-1 leading-4">
              {t("chat.contactLocked")}
            </Text>
          </View>
        )}

        {/* Inverted, over the reversed messages: it opens at the newest. */}
        <FlatList
          ref={list}
          inverted
          // A new message doesn't move who is reading older ones.
          maintainVisibleContentPosition={{ minIndexForVisible: 0, autoscrollToTopThreshold: 60 }}
          className="flex-1"
          data={[...messages].reverse()}
          keyExtractor={({ id }) => String(id)}
          contentContainerClassName="gap-1.5 p-3"
          keyboardShouldPersistTaps="handled"
          onEndReached={() => void thread.loadOlder()}
          onEndReachedThreshold={0.2}
          ListEmptyComponent={thread.loaded ? undefined : <Loading />}
          renderItem={({ item }) => (
            <MessageBubble message={item} onReport={() => void thread.report(item.id)} />
          )}
        />
      </ThreadFrame>
    </MainLayout>
  );
}
