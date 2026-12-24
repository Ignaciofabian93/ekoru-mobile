import ListRow from "@/components/Patterns/ListRow/ListRow";
import { Text } from "@/components/Primitives/Text/Text";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../i18n";
import { notificationIcon } from "../lib/notificationIcon";
import { relativeTime } from "../lib/relativeTime";
import type { AppNotification } from "../types";

interface NotificationItemProps {
  notification: AppNotification;
  onPress: () => void;
}

export default function NotificationItem({ notification, onPress }: NotificationItemProps) {
  const { t, i18n } = useTranslation(NAMESPACE);
  const { type, title, message, isRead, createdAt } = notification;

  return (
    <ListRow
      {...notificationIcon(type)}
      title={title}
      description={message}
      strong={!isRead}
      onPress={onPress}
      trailing={
        <View
          accessibilityLabel={isRead ? undefined : t("filters.unread")}
          className={isRead ? "size-2" : "size-2 rounded-full bg-primary"}
        />
      }
    >
      <Text size="xs" color="tertiary">
        {relativeTime(createdAt, t, i18n.language)}
      </Text>
    </ListRow>
  );
}
