import Avatar from "@/components/Primitives/Avatar/Avatar";
import MainButton from "@/components/Primitives/Button/MainButton";
import TextLink from "@/components/Primitives/Links/TextLink";
import { Text } from "@/components/Primitives/Text/Text";
import useAppRouter from "@/hooks/useAppRouter";
import useConfirm from "@/hooks/useConfirm";
import useProfileData from "@/hooks/useProfileData";
import { Ban } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import type { ChatConversation } from "../types";
import { conversationItem } from "../utils";

interface ThreadHeaderProps {
  conversation: ChatConversation;
  onBlock: (blocked: boolean) => void;
}

/** Who the thread is with, what it is about, and the block switch. */
export default function ThreadHeader({ conversation, onBlock }: ThreadHeaderProps) {
  const { t } = useTranslation();
  const { navigate } = useAppRouter();
  const confirm = useConfirm();
  const { name, image, initials } = useProfileData(conversation.counterpart);
  const item = conversationItem(conversation);
  const isBlocked = conversation.status === "BLOCKED";

  const toggleBlock = async () => {
    const isSure =
      isBlocked ||
      (await confirm({
        title: t("chat.block"),
        message: t("chat.blockConfirm"),
        confirmLabel: t("chat.block"),
        destructive: true,
      }));
    if (isSure) onBlock(!isBlocked);
  };

  return (
    <View className="flex flex-row items-center gap-3 border-b border-border-light bg-surface px-4 py-2.5">
      <Avatar image={image} initials={initials} />
      <View className="flex flex-1 flex-col gap-0.5">
        <Text weight="bold" numberOfLines={1}>
          {name}
        </Text>
        {item ? (
          <TextLink size="xs" label={item.name} onPress={() => navigate(item.route)} />
        ) : (
          <Text size="xs" color="tertiary">
            {t("chat.itemUnavailable")}
          </Text>
        )}
      </View>
      {!isBlocked || conversation.blockedByMe ? (
        <MainButton
          size="sm"
          variant="ghost"
          leftIcon={Ban}
          text={t(isBlocked ? "chat.unblock" : "chat.block")}
          onPress={() => void toggleBlock()}
          className="-mr-2 min-w-0 px-2"
        />
      ) : null}
    </View>
  );
}
