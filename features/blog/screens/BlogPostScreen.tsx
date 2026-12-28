import { MainLayout } from "@/components/Layout";
import { ItemFallback } from "@/components/Patterns/ItemDetail";
import RemoteImage from "@/components/Primitives/RemoteImage/RemoteImage";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { heroFrameClass, useHeroSize } from "@/design/hero";
import { formatDate } from "@/utils/formatDate";
import { useLocalSearchParams } from "expo-router";
import { Newspaper } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import useBlogPost from "../hooks/useBlogPost";
import { NAMESPACE } from "../i18n";

export default function BlogPostScreen() {
  const { t, i18n } = useTranslation(NAMESPACE);
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { post, ...query } = useBlogPost(slug);
  const size = useHeroSize();

  if (!post) return <ItemFallback query={query} icon={Newspaper} tone="teal" title={t("noArticles")} />;

  const { translation, coverImage, publishedAt } = post;

  return (
    <MainLayout>
      <RemoteImage path={coverImage} fallback={null} className={heroFrameClass} style={size} />
      <View className="flex flex-col gap-4 px-4 py-5">
        <View className="flex flex-col gap-1.5">
          <Title level="h1" size="h3">
            {translation?.title}
          </Title>
          <Text size="xs" color="tertiary">
            {formatDate(publishedAt, i18n.language, "long")}
          </Text>
        </View>
        <Text color="secondary" className="leading-6">
          {translation?.content ?? translation?.excerpt}
        </Text>
      </View>
    </MainLayout>
  );
}
