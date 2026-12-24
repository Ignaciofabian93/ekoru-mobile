import { HorizontalScroll, ScreenSection, SectionHeader } from "@/components/Layout";
import SoftGradient from "@/components/Primitives/Gradient/SoftGradient";
import Skeleton from "@/components/Primitives/Skeleton/Skeleton";
import { Text } from "@/components/Primitives/Text/Text";
import { LARGE_TEXT } from "@/design/text";
import { colors, type Tone } from "@/design/tokens";
import useAppRouter from "@/hooks/useAppRouter";
import useCatalog, { type CatalogNode } from "@/hooks/useCatalog";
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

function DepartmentTile({ department, tone }: { department: CatalogNode; tone: Tone }) {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();

  return (
    <Pressable
      onPress={() => navigate(department.href)}
      accessibilityRole="link"
      className="active:opacity-85"
    >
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
          {department.name}
        </Text>
        <View className="flex flex-row items-center justify-between gap-1">
          <Text
            size="xs"
            color="white"
            numberOfLines={1}
            maxFontSizeMultiplier={LARGE_TEXT}
            className="shrink"
          >
            {t("categoryCount", { count: department.children?.length ?? 0 })}
          </Text>
          <ChevronRight size={14} strokeWidth={2} color={colors.white} />
        </View>
      </SoftGradient>
    </Pressable>
  );
}

export default function DepartmentsSection() {
  const { t } = useTranslation(NAMESPACE);
  const { categories: departments, loading, error, refetch } = useCatalog("marketplace");
  const count = departments.length;

  if (count === 0 && !loading && !error) return null;

  return (
    <ScreenSection>
      <SectionHeader
        title={t("browseDepartments")}
        subtitle={count > 0 ? t("departments", { count }) : undefined}
      />
      <HorizontalScroll
        itemWidth={TILE_WIDTH}
        loading={loading}
        error={error}
        onRetry={refetch}
        skeleton={TileSkeleton}
      >
        {departments.map((department, index) => (
          <DepartmentTile
            key={department.id}
            department={department}
            tone={TILE_TONES[index % TILE_TONES.length]}
          />
        ))}
      </HorizontalScroll>
    </ScreenSection>
  );
}
