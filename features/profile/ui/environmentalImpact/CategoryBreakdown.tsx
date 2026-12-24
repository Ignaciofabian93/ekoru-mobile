import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import SoftGradient from "@/components/Primitives/Gradient/SoftGradient";
import { Text } from "@/components/Primitives/Text/Text";
import useCatalog from "@/hooks/useCatalog";
import { Layers } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import {
  formatSaving,
  METRICS,
  productCategoryNames,
  savingBars,
  type ImpactCategory,
  type Metric,
} from "../../utils/impact";
import { NAMESPACE } from "./i18n";

interface CategoryBreakdownProps {
  categories: ImpactCategory[];
  metric: Metric;
}

/** What each category saved, as bars against the highest. */
export default function CategoryBreakdown({ categories, metric }: CategoryBreakdownProps) {
  const { t } = useTranslation(NAMESPACE);
  const names = productCategoryNames(useCatalog("marketplace").categories);
  const bars = savingBars(categories, metric).sort((a, b) => b.amount - a.amount);

  return (
    <SectionCard icon={Layers} title={t("categories.title")}>
      {bars.map(({ productCategoryId: id, categoryName, itemCount, amount, percent }) => (
        <View key={id ?? categoryName ?? "unknown"} className="flex flex-col gap-1.5">
          <View className="flex flex-row items-baseline justify-between gap-3">
            <Text size="sm" weight="semibold" numberOfLines={1} className="shrink">
              {categoryName || (id && names.get(id)) || t("categories.unknown")}
            </Text>
            <Text size="sm" weight="semibold">
              {formatSaving(metric, amount)}
            </Text>
          </View>
          <View className="h-2 overflow-hidden rounded-full bg-border-light">
            <SoftGradient
              tone={METRICS[metric].tone}
              className="h-full rounded-full border-0"
              style={{ width: `${percent}%` }}
            />
          </View>
          <Text size="xs" color="secondary">
            {t("categories.items", { count: itemCount })}
          </Text>
        </View>
      ))}
    </SectionCard>
  );
}
