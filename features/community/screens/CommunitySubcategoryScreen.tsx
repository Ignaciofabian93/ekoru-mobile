import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import { MainLayout, VerticalScroll } from "@/components/Layout";
import PageHero from "@/components/Patterns/PageHero/PageHero";
import { routes } from "@/utils/routes";
import { useLocalSearchParams } from "expo-router";
import { Users } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import useCommunitySubcategory from "../hooks/useCommunitySubcategory";
import { NAMESPACE } from "../i18n";
import EventList from "../ui/EventList";

type Params = { slug: string; name?: string; catSlug: string; catName?: string };

export default function CommunitySubcategoryScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { slug, name, catSlug, catName } = useLocalSearchParams<Params>();
  const { subcategory, loading, error, refetch } = useCommunitySubcategory(slug);
  const translation = subcategory?.translation;
  const title = name ?? translation?.subCategory ?? t("community");

  return (
    <MainLayout>
      <PageHero
        title={title}
        subtitle={translation?.description ?? t("communitySubcategorySubtitle")}
        crumbs={[
          { label: t("community"), href: "/(community)" },
          ...(catName
            ? [{ label: catName, href: routes.communityCategory({ slug: catSlug, name: catName }) }]
            : []),
          { label: title },
        ]}
      />
      {subcategory ? (
        <VerticalScroll>
          <EventList communitySubCategoryId={subcategory.id} />
        </VerticalScroll>
      ) : (
        <ListPlaceholder
          loading={loading}
          error={error}
          onRetry={refetch}
          empty={{ icon: Users, tone: "violet", title: t("notFound") }}
        />
      )}
    </MainLayout>
  );
}
