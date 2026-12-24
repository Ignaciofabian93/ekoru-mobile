import { StoreProductRail } from "@/components/Cards/ProductCards";
import { ScreenSection, SectionHeader } from "@/components/Layout";
import useAppRouter from "@/hooks/useAppRouter";
import { useTranslation } from "react-i18next";
import { useHomeStoreProducts } from "../hooks/useHomeData";
import { NAMESPACE } from "../i18n";

export default function StoreProductsHighlight() {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();
  const rail = useHomeStoreProducts();

  return (
    <ScreenSection>
      <SectionHeader
        title={t("storeProducts.title")}
        subtitle={t("storeProducts.subtitle")}
        action={{ label: t("storeProducts.seeAll"), onPress: () => navigate("/(stores)") }}
      />
      <StoreProductRail {...rail} empty={t("storeProducts.noProducts")} />
    </ScreenSection>
  );
}
