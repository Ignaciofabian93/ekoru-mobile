import ListRow from "@/components/Patterns/ListRow/ListRow";
import RemoteImage from "@/components/Primitives/RemoteImage/RemoteImage";
import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import useAppRouter from "@/hooks/useAppRouter";
import { formatDate } from "@/utils/formatDate";
import { routes } from "@/utils/routes";
import { Heart, Newspaper } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import type { BlogPost } from "../types";

/** A post in its topic's list. */
export default function BlogPostRow({ post }: { post: BlogPost }) {
  const { i18n } = useTranslation();
  const { navigate } = useAppRouter();
  const { translation, coverImage, publishedAt, likes } = post;

  if (!translation) return null;
  const { slug, title, excerpt } = translation;

  return (
    <ListRow
      title={title}
      description={excerpt ?? undefined}
      onPress={() => navigate(routes.blogPost({ slug, name: title }))}
      leading={
        <RemoteImage
          path={coverImage}
          fallbackIcon={Newspaper}
          fallbackIconSize={22}
          className="size-16 rounded-lg"
        />
      }
    >
      <View className="mt-1 flex flex-row items-center gap-3">
        <Text size="xs" color="tertiary">
          {formatDate(publishedAt, i18n.language)}
        </Text>
        <View className="flex flex-row items-center gap-1">
          <Heart size={12} color={colors.foregroundTertiary} strokeWidth={2} />
          <Text size="xs" color="tertiary">
            {likes}
          </Text>
        </View>
      </View>
    </ListRow>
  );
}
