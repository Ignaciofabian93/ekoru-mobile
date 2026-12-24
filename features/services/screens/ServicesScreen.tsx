import { MainLayout, VerticalScroll } from "@/components/Layout";
import AdBanner from "@/components/Patterns/AdBanner/AdBanner";
import { CategoryList } from "@/components/Patterns/Catalog";
import PageHero from "@/components/Patterns/PageHero/PageHero";
import useAppRouter from "@/hooks/useAppRouter";
import useRequireAuth from "@/hooks/useRequireAuth";
import { Wrench } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

const WALLPAPER = require("@/assets/images/wallpaper-3.jpg");

export default function ServicesScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { goToTab } = useAppRouter();
  const { requireAuth } = useRequireAuth();

  return (
    <MainLayout>
      <PageHero title={t("services")} subtitle={t("headerSubtitle")} wallpaper={WALLPAPER} />
      <VerticalScroll>
        <CategoryList kind="services" title={t("browseCategories")} icon={Wrench} tone="slate" />
        <AdBanner
          variant="charcoal"
          title={t("offerService")}
          ctaText={t("offerServiceCta")}
          onPress={() => requireAuth() && goToTab("/(tabs)/publish")}
        />
      </VerticalScroll>
    </MainLayout>
  );
}
