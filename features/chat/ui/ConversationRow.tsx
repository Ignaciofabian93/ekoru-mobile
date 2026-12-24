import ListRow from "@/components/Patterns/ListRow/ListRow";
import Avatar from "@/components/Primitives/Avatar/Avatar";
import Badge from "@/components/Primitives/Badge/Badge";
import { Text } from "@/components/Primitives/Text/Text";
import useAppRouter from "@/hooks/useAppRouter";
import useProfileData from "@/hooks/useProfileData";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import type { ChatConversation } from "../types";
import { conversationItem, shortTime, threadRoute } from "../utils";

export default function ConversationRow({ conversation }: { conversation: ChatConversation }) {
  const { t, i18n } = useTranslation();
  const { navigate } = useAppRouter();
  const { name, image, initials } = useProfileData(conversation.counterpart);
  const { lastMessage, unreadCount } = conversation;
  const itemName = conversationItem(conversation)?.name ?? t("chat.itemUnavailable");
  const isUnread = unreadCount > 0;

  return (
    <ListRow
      leading={<Avatar image={image} initials={initials} />}
      title={name}
      strong={isUnread}
      onPress={() => navigate(threadRoute(conversation.id))}
      trailing={
        <View className="flex flex-col items-end gap-1 self-start">
          <Text size="xs" color="tertiary">
            {shortTime(conversation.lastMessageAt, i18n.language)}
          </Text>
          {isUnread ? (
            <Badge label={unreadCount > 99 ? "99+" : String(unreadCount)} tone="rose" className="self-end" />
          ) : null}
        </View>
      }
    >
      <Text size="xs" color="secondary" numberOfLines={1}>
        {`${t(`chat.roles.${conversation.myRole}`)} · ${itemName}`}
      </Text>
      {lastMessage ? (
        <Text
          size="sm"
          weight={isUnread ? "semibold" : "normal"}
          color={isUnread ? "default" : "secondary"}
          numberOfLines={1}
        >
          {lastMessage.mine ? `${t("chat.you")}: ${lastMessage.body}` : lastMessage.body}
        </Text>
      ) : null}
    </ListRow>
  );
}
