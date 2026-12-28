import { HorizontalScroll, ScreenSection, SectionHeader } from "@/components/Layout";
import Avatar from "@/components/Primitives/Avatar/Avatar";
import Skeleton from "@/components/Primitives/Skeleton/Skeleton";
import { Text } from "@/components/Primitives/Text/Text";
import { LARGE_TEXT } from "@/design/text";
import useAppRouter from "@/hooks/useAppRouter";
import useCategoryBusinesses, { type BusinessKind } from "@/hooks/useCategoryBusinesses";
import useProfileData from "@/hooks/useProfileData";
import type { PublicSeller } from "@/types/user";
import { routes } from "@/utils/routes";
import { Pressable, View } from "react-native";

const ITEM_WIDTH = 80;

/** Room for a name of two lines: what is below doesn't move when they load. */
const nameClass = "min-h-7.5";

const BusinessSkeleton = () => (
  <View className="flex flex-col items-center gap-1.5" style={{ width: ITEM_WIDTH }}>
    <View className="size-16 rounded-full border border-border-strong bg-white p-1">
      <Skeleton className="h-full rounded-full" />
    </View>
    <View className={nameClass} />
  </View>
);

function Business({ seller }: { seller: PublicSeller }) {
  const { navigate } = useAppRouter();
  const { name, initials, image } = useProfileData(seller);

  return (
    <Pressable
      onPress={() => navigate(routes.seller(seller.id))}
      accessibilityRole="link"
      className="flex flex-col items-center gap-1.5 active:opacity-80"
      style={{ width: ITEM_WIDTH }}
    >
      <Avatar
        image={image}
        initials={initials}
        size="md"
        className="size-16 border border-border-strong bg-white"
      />
      <Text
        size="xs"
        weight="medium"
        align="center"
        numberOfLines={2}
        maxFontSizeMultiplier={LARGE_TEXT}
        className={nameClass}
      >
        {name}
      </Text>
    </Pressable>
  );
}

interface BusinessRowProps {
  kind: BusinessKind;
  /** The category they are in, once it is known. */
  categoryId?: number;
  title: string;
}

/** The logos of the businesses in a category; nothing when it has none. */
export default function BusinessRow({ kind, categoryId, title }: BusinessRowProps) {
  const { businesses, loading, error, refetch } = useCategoryBusinesses(kind, categoryId);

  if (businesses.length === 0 && !loading && !error) return null;

  return (
    <ScreenSection className="gap-3">
      <SectionHeader title={title} />
      <HorizontalScroll
        itemWidth={ITEM_WIDTH}
        loading={loading}
        skeleton={BusinessSkeleton}
        error={error}
        onRetry={refetch}
      >
        {businesses.map((seller) => (
          <Business key={seller.id} seller={seller} />
        ))}
      </HorizontalScroll>
    </ScreenSection>
  );
}
