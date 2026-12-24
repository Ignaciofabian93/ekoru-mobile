import { MainLayout, VerticalScroll } from "@/components/Layout";
import { CategoryList } from "@/components/Patterns/Catalog";
import PageHero from "@/components/Patterns/PageHero/PageHero";
import { Users } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";
import EventList from "../ui/EventList";

export default function CommunityScreen() {
  const { t } = useTranslation(NAMESPACE);

  return (
    <MainLayout>
      <PageHero title={t("community")} subtitle={t("headerSubtitle")} />
      <VerticalScroll>
        <CategoryList kind="community" title={t("browseCategories")} icon={Users} tone="violet" />
        <EventList />
      </VerticalScroll>
    </MainLayout>
  );
}
