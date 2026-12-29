import { HorizontalScroll, ScreenSection, SectionHeader } from "@/components/Layout";
import SoftGradient from "@/components/Primitives/Gradient/SoftGradient";
import Skeleton from "@/components/Primitives/Skeleton/Skeleton";
import { Text } from "@/components/Primitives/Text/Text";
import { LARGE_TEXT } from "@/design/text";
import { colors, type Tone } from "@/design/tokens";
import useAppRouter from "@/hooks/useAppRouter";
import useCatalog, { type CatalogKind, type CatalogNode } from "@/hooks/useCatalog";
import { ChevronRight } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { NAMESPACE } from "../i18n";

const TILE_WIDTH = 144;
const TILE_TONES: Tone[] = ["sage", "cyan", "amber", "blue", "violet", "teal"];

const TileSkeleton = () => (
  <View style={{ width: TILE_WIDTH }}>
    <Skeleton className="h-28 rounded-xl" />
  </View>
);

interface TileProps {
  category: CatalogNode;
  tone: Tone;
  countInside: (count: number) => string;
}

function CategoryTile({ category, tone, countInside }: TileProps) {
  const { navigate } = useAppRouter();

  return (
    <Pressable onPress={() => navigate(category.href)} accessibilityRole="link" className="active:opacity-85">
      <SoftGradient
        tone={tone}
        className="flex h-28 flex-col justify-end gap-2 rounded-xl p-3"
        style={{ width: TILE_WIDTH }}
      >
        <Text
          size="sm"
          weight="semibold"
          color="white"
          numberOfLines={2}
          maxFontSizeMultiplier={LARGE_TEXT}
          className="leading-4.5"
        >
          {category.name}
        </Text>
        <View className="flex flex-row items-center justify-between gap-1">
          <Text
            size="xs"
            color="white"
            numberOfLines={1}
            maxFontSizeMultiplier={LARGE_TEXT}
            className="shrink"
          >
            {countInside(category.children?.length ?? 0)}
          </Text>
          <ChevronRight size={14} strokeWidth={2} color={colors.white} />
        </View>
      </SoftGradient>
    </Pressable>
  );
}

interface CategoryTilesProps {
  kind: CatalogKind;
  title: string;
  /** How many there are, when they have a name of their own, e.g. departments. */
  countAll?: (count: number) => string;
  /** The same for what each one has inside. */
  countInside?: (count: number) => string;
}

/** The categories of a section in one line, over what it lists. */
export default function CategoryTiles({ kind, title, countAll, countInside }: CategoryTilesProps) {
  const { t } = useTranslation(NAMESPACE);
  const { categories, loading, error, refetch } = useCatalog(kind);
  const all = countAll ?? ((count: number) => t("available", { count }));
  const inside = countInside ?? ((count: number) => t("subcategories", { count }));
  const count = categories.length;

  if (count === 0 && !loading && !error) return null;

  return (
    <ScreenSection>
      <SectionHeader title={title} subtitle={count > 0 ? all(count) : undefined} />
      <HorizontalScroll
        itemWidth={TILE_WIDTH}
        loading={loading}
        error={error}
        onRetry={refetch}
        skeleton={TileSkeleton}
      >
        {categories.map((category, index) => (
          <CategoryTile
            key={category.id}
            category={category}
            tone={TILE_TONES[index % TILE_TONES.length]}
            countInside={inside}
          />
        ))}
      </HorizontalScroll>
    </ScreenSection>
  );
}
