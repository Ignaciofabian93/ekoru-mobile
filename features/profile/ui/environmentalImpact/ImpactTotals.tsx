import SoftGradient from "@/components/Primitives/Gradient/SoftGradient";
import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { formatSaving, METRIC_NAMES, METRICS, type ImpactYear } from "../../utils/impact";
import { NAMESPACE } from "./i18n";

/** The two headline figures of the year. */
export default function ImpactTotals({ impact }: { impact: ImpactYear }) {
  const { t } = useTranslation(NAMESPACE);

  return (
    <View className="flex flex-row gap-3">
      {METRIC_NAMES.map((metric) => {
        const { icon: Icon, tone, total } = METRICS[metric];
        return (
          <SoftGradient key={metric} tone={tone} className="flex flex-1 flex-col gap-2 rounded-2xl p-4">
            <View className="flex flex-row items-center gap-1.5">
              <Icon size={16} strokeWidth={2} color={colors.white} />
              <Text size="sm" weight="semibold" color="white" numberOfLines={1} className="shrink">
                {t(`totals.${metric}`)}
              </Text>
            </View>
            <Text size="3xl" weight="bold" color="white" numberOfLines={1} adjustsFontSizeToFit>
              {formatSaving(metric, impact[total])}
            </Text>
          </SoftGradient>
        );
      })}
    </View>
  );
}
