import { NAMESPACE } from "@/components/Navigation/i18n";
import CountBadge from "@/components/Primitives/Badge/CountBadge";
import IconButton from "@/components/Primitives/Button/IconButton";
import { colors } from "@/design/tokens";
import useAppRouter from "@/hooks/useAppRouter";
import useUnreadNotifications from "@/hooks/useUnreadNotifications";
import { Bell } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

/** Opens the notifications and counts the unread ones. */
export default function NotificationBell() {
  const { t } = useTranslation(NAMESPACE);
  const { goToTab } = useAppRouter();
  const count = useUnreadNotifications();

  return (
    <View>
      <IconButton
        icon={Bell}
        label={count === 0 ? t("a11y.bellNoUnread") : t("a11y.bellUnread", { count })}
        onPress={() => goToTab("/(tabs)/notifications")}
        size="lg"
        iconColor={colors.foreground}
      />
      {count > 0 ? <CountBadge count={count} className="top-1 left-6" /> : null}
    </View>
  );
}
