import Notice from "@/components/Feedback/Notice/Notice";
import useAppRouter from "@/hooks/useAppRouter";
import { useSeller } from "@/store/useAuthStore";
import { hasFullLocation } from "@/utils/seller";
import { MapPinOff } from "lucide-react-native";
import { useTranslation } from "react-i18next";

/** Warns sellers without a full location that search leaves their listings out. */
export default function LocationNotice() {
  const { t } = useTranslation();
  const { navigate } = useAppRouter();
  const seller = useSeller();

  if (!seller || hasFullLocation(seller)) return null;

  return (
    <Notice
      icon={MapPinOff}
      tone="amber"
      title={t("locationNotice.title")}
      description={t("locationNotice.body")}
      action={{ label: t("locationNotice.action"), onPress: () => navigate("/(profile)/edit-profile") }}
    />
  );
}
