import ErrorScreen from "@/components/Feedback/ErrorScreen/ErrorScreen";
import { useTranslation } from "react-i18next";

export default function NotFoundScreen() {
  const { t } = useTranslation();
  return <ErrorScreen title={t("errorScreen.notFoundTitle")} message={t("errorScreen.notFoundBody")} />;
}
