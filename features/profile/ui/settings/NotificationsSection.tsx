import { ListGroup, SwitchRow } from "@/components/Patterns/ListRow/ListRow";
import { Mail } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import usePreferenceSwitch from "../../hooks/usePreferenceSwitch";
import { NAMESPACE } from "./i18n";

export default function NotificationsSection() {
  const { t } = useTranslation(NAMESPACE);
  const email = usePreferenceSwitch("enableEmailNotifications", t("notifications.title"));

  return (
    <ListGroup title={t("notifications.title")} hint={t("notifications.hint")}>
      <SwitchRow icon={Mail} title={t("notifications.email")} {...email} />
    </ListGroup>
  );
}
