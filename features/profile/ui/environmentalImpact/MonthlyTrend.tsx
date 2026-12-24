import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import SoftGradient from "@/components/Primitives/Gradient/SoftGradient";
import { Text } from "@/components/Primitives/Text/Text";
import { formatDate } from "@/utils/formatDate";
import clsx from "clsx";
import { ChartColumn } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { formatSaving, METRICS, savingBars, type ImpactMonth, type Metric } from "../../utils/impact";
import { NAMESPACE } from "./i18n";

/** What each month saved, as columns: the best one says how much, until another is tapped. */
export default function MonthlyTrend({ months, metric }: { months: ImpactMonth[]; metric: Metric }) {
  const { t, i18n } = useTranslation(NAMESPACE);
  const [tapped, setTapped] = useState<number | null>(null);
  const columns = savingBars(months, metric);
  const shown = columns.find(({ month, percent }) => (tapped ? month === tapped : percent === 100));
  if (!shown) return null;

  const nameOf = (month: number, format: "monthName" | "monthInitial") =>
    formatDate(new Date(2000, month - 1), i18n.language, format);

  return (
    <SectionCard icon={ChartColumn} title={t("months.title")}>
      <View className="flex flex-row items-baseline justify-between gap-3">
        <Text size="sm" weight="semibold" className="capitalize">
          {nameOf(shown.month, "monthName")}
        </Text>
        <Text size="sm" weight="semibold">
          {formatSaving(metric, shown.amount)}
        </Text>
      </View>
      <View className="flex h-40 flex-row gap-1">
        {columns.map(({ month, amount, percent }) => (
          <Pressable
            key={month}
            onPress={() => setTapped(month)}
            accessibilityRole="button"
            accessibilityLabel={`${nameOf(month, "monthName")}: ${formatSaving(metric, amount)}`}
            accessibilityState={{ selected: month === shown.month }}
            className="flex flex-1 flex-col gap-1.5 active:opacity-80"
          >
            <View className="flex flex-1 justify-end border-b border-border-strong">
              {amount > 0 ? (
                <SoftGradient
                  tone={METRICS[metric].tone}
                  className={clsx("rounded-t border-0", month !== shown.month && "opacity-50")}
                  style={{ height: `${Math.max(percent, 3)}%` }}
                />
              ) : null}
            </View>
            <Text
              size="xs"
              align="center"
              weight={month === shown.month ? "bold" : "normal"}
              color={month === shown.month ? "default" : "secondary"}
            >
              {nameOf(month, "monthInitial")}
            </Text>
          </Pressable>
        ))}
      </View>
    </SectionCard>
  );
}
