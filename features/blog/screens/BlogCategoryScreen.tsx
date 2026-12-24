import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import { MainLayout, ScreenSection, SectionHeader, VerticalScroll } from "@/components/Layout";
import { Pagination } from "@/components/Patterns/Catalog";
import { ListGroup } from "@/components/Patterns/ListRow/ListRow";
import PageHero from "@/components/Patterns/PageHero/PageHero";
import { useLocalSearchParams } from "expo-router";
import { Newspaper } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import useBlogPosts from "../hooks/useBlogPosts";
import { NAMESPACE } from "../i18n";
import BlogPostRow from "../ui/BlogPostRow";

export default function BlogCategoryScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { slug, name } = useLocalSearchParams<{ slug: string; name?: string }>();
  const { posts, ...list } = useBlogPosts(slug);
  const title = name ?? t("articles");

  return (
    <MainLayout>
      <PageHero
        title={title}
        subtitle={t("blogCategorySubtitle")}
        crumbs={[{ label: t("blog"), href: "/(blog)" }, { label: title }]}
      />
      <VerticalScroll>
        <ScreenSection>
          <SectionHeader title={t("articles")} />
          {posts.length > 0 ? (
            <ListGroup>
              {posts.map((post) => (
                <BlogPostRow key={post.id} post={post} />
              ))}
            </ListGroup>
          ) : (
            <ListPlaceholder
              loading={list.loading}
              error={list.error}
              onRetry={list.refetch}
              empty={{ icon: Newspaper, tone: "teal", title: t("noArticles") }}
            />
          )}
          <Pagination list={list} />
        </ScreenSection>
      </VerticalScroll>
    </MainLayout>
  );
}
