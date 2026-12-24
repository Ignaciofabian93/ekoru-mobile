import EmptyState from "@/components/Feedback/EmptyState/EmptyState";
import { MainLayout } from "@/components/Layout";
import useAppRouter from "@/hooks/useAppRouter";
import { ShoppingCart } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

export default function EmptyCart() {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();

  return (
    <MainLayout>
      <EmptyState
        fill
        icon={ShoppingCart}
        title={t("empty.title")}
        description={t("empty.subtitle")}
        action={{ label: t("empty.cta"), onPress: () => navigate("/(marketplace)") }}
      />
    </MainLayout>
  );
}
