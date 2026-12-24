import Notice from "@/components/Feedback/Notice/Notice";
import useAppRouter from "@/hooks/useAppRouter";
import { useSeller } from "@/store/useAuthStore";
import { EyeOff } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../settings/i18n";

/** Reminds whoever paused their account that nobody sees them. */
export default function PausedNotice() {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();

  if (useSeller()?.isActive !== false) return null;

  return (
    <Notice
      icon={EyeOff}
      tone="amber"
      title={t("account.paused")}
      description={t("account.pausedMessage")}
      action={{ label: t("header.title"), onPress: () => navigate("/(profile)/settings") }}
    />
  );
}
