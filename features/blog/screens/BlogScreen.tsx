import { MainLayout, VerticalScroll } from "@/components/Layout";
import { CategoryList } from "@/components/Patterns/Catalog";
import PageHero from "@/components/Patterns/PageHero/PageHero";
import { Newspaper } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

export default function BlogScreen() {
  const { t } = useTranslation(NAMESPACE);

  return (
    <MainLayout>
      <PageHero title={t("blog")} subtitle={t("headerSubtitle")} />
      <VerticalScroll>
        <CategoryList kind="blog" title={t("browseTopics")} icon={Newspaper} tone="teal" />
      </VerticalScroll>
    </MainLayout>
  );
}
