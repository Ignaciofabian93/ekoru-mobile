import { MainLayout, VerticalScroll } from "@/components/Layout";
import AdBanner from "@/components/Patterns/AdBanner/AdBanner";
import { CategoryList } from "@/components/Patterns/Catalog";
import PageHero from "@/components/Patterns/PageHero/PageHero";
import useAppRouter from "@/hooks/useAppRouter";
import useRequireAuth from "@/hooks/useRequireAuth";
import { Store } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

const WALLPAPER = require("@/assets/images/wallpaper-2.jpg");

export default function StoresScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { goToTab } = useAppRouter();
  const { requireAuth } = useRequireAuth();

  return (
    <MainLayout>
      <PageHero title={t("stores")} subtitle={t("headerSubtitle")} wallpaper={WALLPAPER} />
      <VerticalScroll>
        <CategoryList kind="stores" title={t("browseCategories")} icon={Store} tone="cyan" />
        <AdBanner
          variant="sky"
          title={t("sellSustainably")}
          ctaText={t("openStore")}
          onPress={() => requireAuth() && goToTab("/(tabs)/publish")}
        />
      </VerticalScroll>
    </MainLayout>
  );
}
