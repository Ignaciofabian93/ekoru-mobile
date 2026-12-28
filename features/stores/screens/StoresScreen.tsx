import { MainLayout, VerticalScroll } from "@/components/Layout";
import { CategoryList } from "@/components/Patterns/Catalog";
import PageHero from "@/components/Patterns/PageHero/PageHero";
import { Store } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

const WALLPAPER = require("@/assets/images/wallpaper-2.jpg");

export default function StoresScreen() {
  const { t } = useTranslation(NAMESPACE);

  return (
    <MainLayout>
      <PageHero title={t("stores")} subtitle={t("headerSubtitle")} wallpaper={WALLPAPER} />
      <VerticalScroll>
        <CategoryList kind="stores" title={t("browseCategories")} icon={Store} tone="cyan" />
      </VerticalScroll>
    </MainLayout>
  );
}
