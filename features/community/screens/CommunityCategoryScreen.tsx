import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import { MainLayout, ScreenSection, SectionHeader, VerticalScroll } from "@/components/Layout";
import ListRow, { ListGroup } from "@/components/Patterns/ListRow/ListRow";
import PageHero from "@/components/Patterns/PageHero/PageHero";
import useAppRouter from "@/hooks/useAppRouter";
import { routes } from "@/utils/routes";
import { useLocalSearchParams } from "expo-router";
import { Users } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import useCommunityCategory from "../hooks/useCommunityCategory";
import { NAMESPACE } from "../i18n";
import EventList from "../ui/EventList";

export default function CommunityCategoryScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();
  const { slug, name } = useLocalSearchParams<{ slug: string; name?: string }>();
  const { category, loading, error, refetch } = useCommunityCategory(slug);
  const title = name ?? category?.translation?.category ?? t("community");
  const topics = (category?.subcategories ?? []).flatMap(({ translation }) => translation ?? []);

  return (
    <MainLayout>
      <PageHero
        title={title}
        subtitle={category?.translation?.description ?? t("communityCategorySubtitle")}
        crumbs={[{ label: t("community"), href: "/(community)" }, { label: title }]}
      />
      {category ? (
        <VerticalScroll>
          {topics.length > 0 ? (
            <ScreenSection>
              <SectionHeader title={t("subcategories")} />
              <ListGroup>
                {topics.map((topic) => (
                  <ListRow
                    key={topic.id}
                    icon={Users}
                    tone="violet"
                    title={topic.subCategory}
                    description={topic.description ?? undefined}
                    onPress={() =>
                      navigate(
                        routes.communitySubcategory(
                          { slug: topic.slug, name: topic.subCategory },
                          { slug, name: title },
                        ),
                      )
                    }
                  />
                ))}
              </ListGroup>
            </ScreenSection>
          ) : null}
          <EventList communityCategoryId={category.id} />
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
